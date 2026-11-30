//! Lead sites: a prototype of a better website for a lead, built by the AI
//! agent in a chat. Each site is an Astro + Tailwind project in its own git
//! repository under `<data folder>/sites/<slug>/`; every agent turn is a
//! commit, so any version can be restored. The app runs `astro dev` for the
//! live preview.

use reqwest::Url;
use scraper::{Html, Selector};
use serde::Deserialize;
use std::collections::{HashMap, HashSet};
use std::fs;
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::{LazyLock, Mutex};
use std::thread;
use std::time::{Duration, Instant, SystemTime};

use crate::cli;
use crate::db::SiteMessage;

pub const DEFAULT_SKILL: &str = include_str!("../default-site-skill.md");

const TEMPLATE: [(&str, &str); 7] = [
    ("package.json", include_str!("../site-template/package.json")),
    ("astro.config.mjs", include_str!("../site-template/astro.config.mjs")),
    ("tsconfig.json", include_str!("../site-template/tsconfig.json")),
    (".gitignore", include_str!("../site-template/gitignore")),
    ("src/styles/global.css", include_str!("../site-template/global.css")),
    ("src/layouts/Layout.astro", include_str!("../site-template/Layout.astro")),
    ("src/pages/index.astro", include_str!("../site-template/index.astro")),
];

const SOURCE_DIR: &str = "_source";
const DEV_LOG: &str = ".dev.log";
const INSTALL_TIMEOUT: Duration = Duration::from_secs(600);
const START_TIMEOUT: Duration = Duration::from_secs(90);
const BUILD_TIMEOUT: Duration = Duration::from_secs(300);
/// How much of the chat goes back to the agent each turn (CLIs don't all
/// keep sessions, so the conversation travels with the prompt).
const HISTORY_MESSAGES: usize = 12;
const HISTORY_MESSAGE_CHARS: usize = 1500;
const SNAPSHOT_PAGES: usize = 5;
const SNAPSHOT_CHARS: usize = 16_000;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// The lead a site is built for, as the Queue shows it.
#[derive(Clone, Debug, Default, Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LeadInfo {
    /// "lead:12" or "prospect:7": one site per Queue item.
    pub key: String,
    pub name: String,
    pub website: String,
    pub category: Option<String>,
    pub location: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub description: Option<String>,
}

/// A folder name from the business name: lowercase ASCII words joined by dashes.
pub fn slugify(name: &str) -> String {
    let mut slug = String::new();
    for c in name.chars() {
        if c.is_ascii_alphanumeric() {
            slug.push(c.to_ascii_lowercase());
        } else if !slug.ends_with('-') && !slug.is_empty() {
            slug.push('-');
        }
    }
    let slug: String = slug.trim_matches('-').chars().take(40).collect();
    let slug = slug.trim_end_matches('-').to_string();
    if slug.is_empty() { "site".to_string() } else { slug }
}

/// A slug for `name` that no folder in `sites_dir` uses yet.
pub fn free_slug(sites_dir: &Path, name: &str) -> String {
    let base = slugify(name);
    let mut slug = base.clone();
    let mut n = 2;
    while sites_dir.join(&slug).exists() {
        slug = format!("{base}-{n}");
        n += 1;
    }
    slug
}

/// Writes the Astro starter and the lead brief, and makes the first commit.
pub fn scaffold(dir: &Path, lead: &LeadInfo, snapshot: &str) -> Result<(), String> {
    for (path, content) in TEMPLATE {
        let file = dir.join(path);
        if let Some(parent) = file.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Couldn't create {}: {e}", parent.display()))?;
        }
        fs::write(&file, content).map_err(|e| format!("Couldn't write {}: {e}", file.display()))?;
    }
    write_source(dir, lead, snapshot)?;
    git(dir, &["init", "-q", "-b", "main"])?;
    commit(dir, "Start from the Astro + Tailwind starter")?;
    Ok(())
}

pub fn write_source(dir: &Path, lead: &LeadInfo, snapshot: &str) -> Result<(), String> {
    let source = dir.join(SOURCE_DIR);
    fs::create_dir_all(&source).map_err(|e| format!("Couldn't create {}: {e}", source.display()))?;
    fs::write(source.join("lead.md"), lead_markdown(lead)).map_err(|e| format!("Couldn't write the lead brief: {e}"))?;
    fs::write(source.join("site.md"), snapshot).map_err(|e| format!("Couldn't write the site snapshot: {e}"))
}

fn lead_markdown(lead: &LeadInfo) -> String {
    let mut out = format!("# {}\n\n- Current website: {}\n", lead.name, lead.website);
    for (label, value) in [
        ("Category", &lead.category),
        ("Location", &lead.location),
        ("Phone", &lead.phone),
        ("Email", &lead.email),
    ] {
        if let Some(value) = value.as_deref().map(str::trim).filter(|v| !v.is_empty()) {
            out.push_str(&format!("- {label}: {value}\n"));
        }
    }
    if let Some(about) = lead.description.as_deref().map(str::trim).filter(|v| !v.is_empty()) {
        out.push_str(&format!("\n## About\n\n{about}\n"));
    }
    out
}

/* Snapshot of the lead's current site */

#[derive(Default)]
struct PageInfo {
    title: String,
    description: String,
    headings: Vec<String>,
    text: Vec<String>,
    images: Vec<String>,
    logo: Option<String>,
    links: Vec<Url>,
    emails: Vec<String>,
    phones: Vec<String>,
    colors: Vec<String>,
}

fn selector(css: &str) -> Selector {
    Selector::parse(css).expect("static selector")
}

fn clean(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn push_unique(list: &mut Vec<String>, value: String) {
    if !value.is_empty() && !list.contains(&value) {
        list.push(value);
    }
}

/// Hex colours in CSS, most used first, leaving out black, white and greys.
fn css_colors(css: &str) -> Vec<String> {
    let mut counts: HashMap<String, usize> = HashMap::new();
    let bytes = css.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'#' {
            let hex: String = css[i + 1..].chars().take_while(|c| c.is_ascii_hexdigit()).take(7).collect();
            if hex.len() == 6 || hex.len() == 3 {
                let full = if hex.len() == 3 { hex.chars().flat_map(|c| [c, c]).collect() } else { hex.clone() };
                let full = full.to_ascii_lowercase();
                let (r, g, b) = (
                    u8::from_str_radix(&full[0..2], 16).unwrap_or(0),
                    u8::from_str_radix(&full[2..4], 16).unwrap_or(0),
                    u8::from_str_radix(&full[4..6], 16).unwrap_or(0),
                );
                let spread = r.max(g).max(b) - r.min(g).min(b);
                if spread > 24 {
                    *counts.entry(format!("#{full}")).or_default() += 1;
                }
            }
            i += 1 + hex.len();
        } else {
            i += 1;
        }
    }
    let mut colors: Vec<(String, usize)> = counts.into_iter().collect();
    colors.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    colors.into_iter().take(6).map(|(color, _)| color).collect()
}

fn extract(html: &str, base: &Url) -> PageInfo {
    let doc = Html::parse_document(html);
    let mut page = PageInfo::default();
    let first_text = |css: &str| doc.select(&selector(css)).next().map(|el| clean(&el.text().collect::<String>()));
    let attr = |css: &str, name: &str| doc.select(&selector(css)).next().and_then(|el| el.value().attr(name).map(clean));

    page.title = first_text("title").unwrap_or_default();
    page.description = attr("meta[name=description]", "content")
        .or_else(|| attr("meta[property='og:description']", "content"))
        .unwrap_or_default();
    if let Some(color) = attr("meta[name=theme-color]", "content") {
        page.colors.push(color);
    }

    for el in doc.select(&selector("h1, h2, h3")) {
        push_unique(&mut page.headings, clean(&el.text().collect::<String>()));
    }
    for el in doc.select(&selector("p, li, blockquote, address")) {
        let text = clean(&el.text().collect::<String>());
        if text.chars().count() >= 25 {
            push_unique(&mut page.text, text);
        }
    }

    let absolute = |href: &str| base.join(href.trim()).ok();
    for el in doc.select(&selector("img")) {
        let value = el.value();
        let Some(src) = value.attr("src").or_else(|| value.attr("data-src")).and_then(absolute) else { continue };
        if !matches!(src.scheme(), "http" | "https") {
            continue;
        }
        let hint = format!("{} {} {}", value.attr("alt").unwrap_or(""), value.attr("class").unwrap_or(""), src.path()).to_lowercase();
        if page.logo.is_none() && hint.contains("logo") {
            page.logo = Some(src.to_string());
        } else {
            push_unique(&mut page.images, src.to_string());
        }
    }
    if let Some(og) = attr("meta[property='og:image']", "content").and_then(|src| absolute(&src)) {
        push_unique(&mut page.images, og.to_string());
    }
    if page.logo.is_none() {
        page.logo = attr("link[rel~=icon]", "href").and_then(|href| absolute(&href)).map(|url| url.to_string());
    }

    for el in doc.select(&selector("a[href]")) {
        let href = el.value().attr("href").unwrap_or("").trim();
        if let Some(mail) = href.strip_prefix("mailto:") {
            push_unique(&mut page.emails, mail.split('?').next().unwrap_or("").to_string());
        } else if let Some(tel) = href.strip_prefix("tel:") {
            push_unique(&mut page.phones, tel.to_string());
        } else if let Some(mut url) = absolute(href) {
            url.set_fragment(None);
            if url.host_str() == base.host_str() && url.path() != base.path() && !page.links.contains(&url) {
                page.links.push(url);
            }
        }
    }

    let mut css = String::new();
    for el in doc.select(&selector("style")) {
        css.push_str(&el.text().collect::<String>());
    }
    for el in doc.select(&selector("[style]")) {
        css.push_str(el.value().attr("style").unwrap_or(""));
        css.push(';');
    }
    for color in css_colors(&css) {
        push_unique(&mut page.colors, color);
    }
    page
}

/// The pages a visitor most likely needs, about/services/contact first.
fn pick_links(links: &[Url], limit: usize) -> Vec<Url> {
    const WANTED: [&str; 8] = ["about", "service", "contact", "menu", "price", "team", "product", "work"];
    let skip = |url: &Url| {
        let path = url.path().to_lowercase();
        [".pdf", ".jpg", ".png", ".zip", "/wp-admin", "/cart", "/login", "/feed"].iter().any(|bad| path.contains(bad))
    };
    let mut picked: Vec<Url> = Vec::new();
    for word in WANTED {
        if let Some(url) = links.iter().find(|url| !skip(url) && url.path().to_lowercase().contains(word) && !picked.contains(url)) {
            picked.push(url.clone());
        }
    }
    for url in links {
        if picked.len() >= limit {
            break;
        }
        if !skip(url) && !picked.contains(url) {
            picked.push(url.clone());
        }
    }
    picked.truncate(limit);
    picked
}

async fn fetch(client: &reqwest::Client, url: &Url) -> Result<(Url, String), String> {
    let response = client.get(url.clone()).send().await.map_err(|e| e.to_string())?;
    let final_url = response.url().clone();
    if !response.status().is_success() {
        return Err(format!("HTTP {}", response.status()));
    }
    let body = response.text().await.map_err(|e| e.to_string())?;
    Ok((final_url, body))
}

/// Reads the lead's current home page and a few inner pages into Markdown
/// the agent can build from. Never fails: an unreachable site is noted.
pub async fn snapshot(website: &str) -> String {
    let raw = website.trim();
    let address = if raw.contains("://") { raw.to_string() } else { format!("https://{raw}") };
    let mut out = format!("# Snapshot of {raw}\n\nTaken by Growth Engine so you can build from what the current site says.\n");
    let Ok(home) = Url::parse(&address) else {
        out.push_str("\nThe website address isn't valid, so nothing was read. Build from `lead.md`.\n");
        return out;
    };
    let client = match reqwest::Client::builder()
        .timeout(Duration::from_secs(20))
        .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36")
        .build()
    {
        Ok(client) => client,
        Err(error) => return format!("{out}\nCouldn't start the web client: {error}\n"),
    };

    let (home_url, body) = match fetch(&client, &home).await {
        Ok(page) => page,
        Err(error) => {
            out.push_str(&format!("\nThe site couldn't be read ({error}). Build from `lead.md` and the business type.\n"));
            return out;
        }
    };
    let first = extract(&body, &home_url);
    let mut pages = vec![(home_url.clone(), first)];
    for url in pick_links(&pages[0].1.links, SNAPSHOT_PAGES - 1) {
        if let Ok((url, body)) = fetch(&client, &url).await {
            let page = extract(&body, &url);
            pages.push((url, page));
        }
    }
    render_snapshot(out, &pages)
}

fn render_snapshot(mut out: String, pages: &[(Url, PageInfo)]) -> String {
    let home = &pages[0].1;
    let mut colors: Vec<String> = Vec::new();
    let (mut emails, mut phones, mut images) = (Vec::new(), Vec::new(), Vec::new());
    for (_, page) in pages {
        page.colors.iter().for_each(|c| push_unique(&mut colors, c.clone()));
        page.emails.iter().for_each(|c| push_unique(&mut emails, c.clone()));
        page.phones.iter().for_each(|c| push_unique(&mut phones, c.clone()));
        page.images.iter().for_each(|c| push_unique(&mut images, c.clone()));
    }

    out.push_str("\n## Brand\n\n");
    if let Some(logo) = pages.iter().find_map(|(_, page)| page.logo.clone()) {
        out.push_str(&format!("- Logo: {logo}\n"));
    }
    if !colors.is_empty() {
        out.push_str(&format!("- Colours used on the site: {}\n", colors.join(", ")));
    }
    if !emails.is_empty() {
        out.push_str(&format!("- Email: {}\n", emails.join(", ")));
    }
    if !phones.is_empty() {
        out.push_str(&format!("- Phone: {}\n", phones.join(", ")));
    }
    if !images.is_empty() {
        out.push_str("\n## Images on the site\n\n");
        for image in images.iter().take(16) {
            out.push_str(&format!("- {image}\n"));
        }
    }

    let mut seen: HashSet<String> = HashSet::new();
    for (url, page) in pages {
        if out.chars().count() >= SNAPSHOT_CHARS {
            break;
        }
        out.push_str(&format!("\n## Page: {url}\n\n"));
        if !page.title.is_empty() {
            out.push_str(&format!("Title: {}\n", page.title));
        }
        if !page.description.is_empty() {
            out.push_str(&format!("Description: {}\n", page.description));
        }
        if !page.headings.is_empty() {
            out.push_str("\nHeadings:\n");
            for heading in page.headings.iter().take(25) {
                out.push_str(&format!("- {heading}\n"));
            }
        }
        let text: Vec<&String> = page.text.iter().filter(|text| seen.insert((*text).clone())).take(40).collect();
        if !text.is_empty() {
            out.push_str("\nText:\n");
            for line in text {
                out.push_str(&format!("> {line}\n"));
            }
        }
    }
    if home.title.is_empty() && home.text.is_empty() {
        out.push_str("\nThe home page had almost no readable text (it may be built with JavaScript). Build from `lead.md`.\n");
    }
    let cut: String = out.chars().take(SNAPSHOT_CHARS).collect();
    cut
}

/* The prompt for one chat turn */

pub fn build_prompt(skill: &str, lead: &LeadInfo, history: &[SiteMessage], message: &str) -> String {
    let mut prompt = format!("{}\n\n## This project\n\n", skill.trim());
    prompt.push_str(&format!(
        "You are building the new site for **{}** (current site: {}). The current folder holds the project; \
         `_source/lead.md` and `_source/site.md` describe the business and its current site.\n",
        lead.name, lead.website
    ));
    let recent = &history[history.len().saturating_sub(HISTORY_MESSAGES)..];
    if !recent.is_empty() {
        prompt.push_str("\n## The conversation so far\n");
        if history.len() > recent.len() {
            prompt.push_str(&format!("({} earlier messages left out.)\n", history.len() - recent.len()));
        }
        for item in recent {
            let who = if item.role == "user" { "User" } else { "You" };
            let text: String = item.content.trim().chars().take(HISTORY_MESSAGE_CHARS).collect();
            prompt.push_str(&format!("\n**{who}:** {text}\n"));
        }
    }
    prompt.push_str(&format!("\n## The request now\n\n{}\n", message.trim()));
    prompt
}

/* Git */

fn command(program: &Path, args: &[&str], dir: &Path) -> Command {
    let mut command = Command::new(program);
    command.args(args).current_dir(dir).stdin(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(CREATE_NO_WINDOW);
    }
    command
}

fn git(dir: &Path, args: &[&str]) -> Result<String, String> {
    let program = cli::find_on_path("git").ok_or("Git isn't installed (no `git` on PATH). Install it from git-scm.com and restart the app.")?;
    // Commits need a name; use the app's own when git has none set up.
    // Files come back exactly as the agent wrote them, whatever the global
    // line-ending setting is.
    let mut full: Vec<&str> = vec!["-c", "core.autocrlf=false"];
    let has_identity = command(&program, &["config", "user.email"], dir)
        .output()
        .map(|out| out.status.success() && !out.stdout.trim_ascii().is_empty())
        .unwrap_or(false);
    if !has_identity {
        full.extend(["-c", "user.name=Growth Engine", "-c", "user.email=growth-engine@users.noreply.github.com"]);
    }
    full.extend(args);
    // Never wait on a password prompt nobody can see.
    let output = command(&program, &full, dir)
        .env("GIT_TERMINAL_PROMPT", "0")
        .env("GCM_INTERACTIVE", "never")
        .output()
        .map_err(|e| format!("Couldn't run git: {e}"))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        let name = args.iter().find(|arg| !arg.starts_with('-') && !arg.contains('=')).unwrap_or(&"");
        return Err(format!("git {name} failed: {}", stderr.trim()));
    }
    Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
}

/// Commits every change; `None` when nothing changed.
pub fn commit(dir: &Path, message: &str) -> Result<Option<String>, String> {
    git(dir, &["add", "-A"])?;
    if git(dir, &["status", "--porcelain"])?.is_empty() {
        return Ok(None);
    }
    let subject: String = clean(message).chars().take(72).collect();
    git(dir, &["commit", "-q", "-m", if subject.is_empty() { "Update" } else { &subject }])?;
    git(dir, &["rev-parse", "HEAD"]).map(Some)
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Version {
    pub hash: String,
    pub subject: String,
    /// Unix milliseconds.
    pub created_at: u64,
}

pub fn versions(dir: &Path) -> Result<Vec<Version>, String> {
    let log = git(dir, &["log", "-n", "50", "--format=%H%x1f%ct%x1f%s"])?;
    Ok(log
        .lines()
        .filter_map(|line| {
            let mut parts = line.splitn(3, '\u{1f}');
            Some(Version {
                hash: parts.next()?.to_string(),
                created_at: parts.next()?.parse::<u64>().ok()? * 1000,
                subject: parts.next().unwrap_or("").to_string(),
            })
        })
        .collect())
}

/// Puts the files back as they were in `hash`, as a new commit.
pub fn restore(dir: &Path, hash: &str) -> Result<Option<String>, String> {
    if hash.len() < 7 || !hash.chars().all(|c| c.is_ascii_hexdigit()) {
        return Err("That version id isn't valid.".into());
    }
    let subject = git(dir, &["log", "-n", "1", "--format=%s", hash])?;
    git(dir, &["restore", &format!("--source={hash}"), "--staged", "--worktree", "--", ":/"])?;
    commit(dir, &format!("Restore \"{subject}\""))
}

/* Live preview: `astro dev` per site */

struct Preview {
    child: Child,
    port: u16,
}

static PREVIEWS: LazyLock<Mutex<HashMap<String, Preview>>> = LazyLock::new(|| Mutex::new(HashMap::new()));

fn url_for(port: u16) -> String {
    format!("http://127.0.0.1:{port}/")
}

/// The preview's address while its server is running.
pub fn preview_url(id: &str) -> Option<String> {
    let mut previews = PREVIEWS.lock().ok()?;
    let alive = previews.get_mut(id).is_some_and(|preview| matches!(preview.child.try_wait(), Ok(None)));
    if !alive {
        previews.remove(id);
        return None;
    }
    previews.get(id).map(|preview| url_for(preview.port))
}

fn log_tail(log: &Path) -> String {
    let log = fs::read_to_string(log).unwrap_or_default();
    let lines: Vec<&str> = log.lines().filter(|line| !line.trim().is_empty()).collect();
    lines[lines.len().saturating_sub(12)..].join("\n")
}

fn modified(path: &Path) -> Option<SystemTime> {
    fs::metadata(path).and_then(|meta| meta.modified()).ok()
}

/// True when node_modules is missing or older than package.json.
fn needs_install(dir: &Path) -> bool {
    match (modified(&dir.join("package.json")), modified(&dir.join("node_modules").join(".package-lock.json"))) {
        (_, None) => true,
        (Some(package), Some(installed)) => package > installed,
        (None, Some(_)) => false,
    }
}

fn spawn_logged(program: &Path, args: &[&str], dir: &Path, log: &Path) -> Result<Child, String> {
    let log = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(log)
        .map_err(|e| format!("Couldn't write {}: {e}", log.display()))?;
    let err = log.try_clone().map_err(|e| e.to_string())?;
    command(program, args, dir)
        .stdout(Stdio::from(log))
        .stderr(Stdio::from(err))
        .spawn()
        .map_err(|e| format!("Couldn't start {}: {e}", program.display()))
}

fn npm() -> Result<PathBuf, String> {
    cli::find_on_path("npm").ok_or_else(|| "Node.js isn't installed (no `npm` on PATH). Install it from nodejs.org and restart the app.".to_string())
}

/// Runs the program to the end, its output going to `log`.
fn run_logged(program: &Path, args: &[&str], dir: &Path, log: &Path, timeout: Duration, what: &str) -> Result<(), String> {
    let mut child = spawn_logged(program, args, dir, log)?;
    let deadline = Instant::now() + timeout;
    loop {
        match child.try_wait() {
            Ok(Some(status)) if status.success() => return Ok(()),
            Ok(Some(_)) => return Err(format!("{what} failed:\n{}", log_tail(log))),
            Ok(None) if Instant::now() >= deadline => {
                cli::kill_tree(&mut child);
                return Err(format!("{what} took more than {} minutes, so it was stopped.", timeout.as_secs() / 60));
            }
            Ok(None) => thread::sleep(Duration::from_millis(300)),
            Err(e) => return Err(format!("Lost track of {what}: {e}")),
        }
    }
}

fn install_if_needed(npm: &Path, dir: &Path, log: &Path, on_stage: &mut dyn FnMut(&str)) -> Result<(), String> {
    if !needs_install(dir) {
        return Ok(());
    }
    on_stage("Installing the site's packages with npm (the first time takes a minute or two)…");
    run_logged(npm, &["install", "--no-audit", "--no-fund"], dir, log, INSTALL_TIMEOUT, "npm install")
}

/// Builds the site for production (`astro build`), so a broken site is
/// caught before it is pushed. Blocking.
pub fn build(dir: &Path, on_stage: &mut dyn FnMut(&str)) -> Result<(), String> {
    let npm = npm()?;
    let source = dir.join(SOURCE_DIR);
    fs::create_dir_all(&source).map_err(|e| format!("Couldn't create {}: {e}", source.display()))?;
    let log = source.join("build.log");
    let _ = fs::write(&log, "");
    install_if_needed(&npm, dir, &log, on_stage)?;
    on_stage("Building the site (npm run build)…");
    run_logged(&npm, &["run", "build"], dir, &log, BUILD_TIMEOUT, "The build")
        .map_err(|error| format!("{error}\n\nAsk the agent to fix the build error, then publish again."))
}

/* GitHub, through the gh CLI */

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GithubStatus {
    pub installed: bool,
    /// The account gh is signed in to.
    pub login: Option<String>,
    /// Why gh can't be used, if it can't.
    pub problem: Option<String>,
}

fn gh_path() -> Result<PathBuf, String> {
    cli::find_on_path("gh").ok_or_else(|| "The GitHub CLI isn't installed (no `gh` on PATH). Install it from cli.github.com, run `gh auth login`, and restart the app.".to_string())
}

fn gh(args: &[&str], dir: &Path) -> Result<String, String> {
    let output = command(&gh_path()?, args, dir)
        .env("GH_PROMPT_DISABLED", "1")
        .output()
        .map_err(|e| format!("Couldn't run gh: {e}"))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("gh {} failed: {}", args[..args.len().min(2)].join(" "), stderr.trim()));
    }
    Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
}

pub fn github_status() -> GithubStatus {
    let dir = std::env::temp_dir();
    if gh_path().is_err() {
        return GithubStatus { installed: false, login: None, problem: gh_path().err() };
    }
    match gh(&["api", "user", "--jq", ".login"], &dir) {
        Ok(login) if !login.is_empty() => GithubStatus { installed: true, login: Some(login), problem: None },
        _ => GithubStatus {
            installed: true,
            login: None,
            problem: Some("gh isn't signed in to GitHub. Run `gh auth login` in a terminal, then check again.".into()),
        },
    }
}

/// A repository name GitHub accepts, optionally as "owner/name".
pub fn valid_repo_name(name: &str) -> Result<String, String> {
    let name = name.trim();
    let ok_part = |part: &str| !part.is_empty() && part.len() <= 100 && part.chars().all(|c| c.is_ascii_alphanumeric() || "-_.".contains(c)) && !part.starts_with('.');
    let parts: Vec<&str> = name.split('/').collect();
    if (parts.len() == 1 || parts.len() == 2) && parts.iter().all(|part| ok_part(part)) {
        Ok(name.to_string())
    } else {
        Err("Use only letters, numbers, - _ and . for the repository name (optionally owner/name).".into())
    }
}

/// Creates the GitHub repository and points the site's `origin` at it.
/// Returns its "owner/name" and web address.
pub fn create_repo(dir: &Path, name: &str, private: bool, description: &str) -> Result<(String, String), String> {
    let name = valid_repo_name(name)?;
    gh(&["repo", "create", &name, if private { "--private" } else { "--public" }, "--description", description], dir)?;
    let info = gh(&["repo", "view", &name, "--json", "nameWithOwner,url", "--jq", ".nameWithOwner + \" \" + .url"], dir)?;
    let (full, url) = info.split_once(' ').ok_or_else(|| format!("gh didn't report the new repository ({info})."))?;
    set_remote(dir, url)?;
    Ok((full.to_string(), url.to_string()))
}

/// Points `origin` at the repository's web address.
pub fn set_remote(dir: &Path, url: &str) -> Result<(), String> {
    let remote = format!("{}.git", url.trim_end_matches('/').trim_end_matches(".git"));
    if git(dir, &["remote"])?.lines().any(|line| line == "origin") {
        git(dir, &["remote", "set-url", "origin", &remote])?;
    } else {
        git(dir, &["remote", "add", "origin", &remote])?;
    }
    Ok(())
}

/// Pushes `main` to `origin` with gh's credentials (what `gh auth setup-git`
/// would configure, without changing the user's git config). Returns the
/// pushed commit.
pub fn push(dir: &Path) -> Result<String, String> {
    let gh = gh_path()?.display().to_string().replace('\\', "/");
    let helper = format!("credential.helper=!\"{gh}\" auth git-credential");
    git(dir, &["-c", "credential.helper=", "-c", &helper, "push", "-u", "origin", "main"])?;
    git(dir, &["rev-parse", "HEAD"])
}

/// Versions made since `pushed` (all of them when nothing was pushed yet).
pub fn unpushed_count(dir: &Path, pushed: Option<&str>) -> usize {
    let range = match pushed {
        Some(hash) => format!("{hash}..HEAD"),
        None => "HEAD".to_string(),
    };
    git(dir, &["rev-list", "--count", &range]).ok().and_then(|count| count.parse().ok()).unwrap_or(0)
}

/// Installs the packages when needed, starts `astro dev` on a free port
/// and waits until it answers. Blocking: run it off the main thread.
pub fn start_preview(id: &str, dir: &Path, on_stage: &mut dyn FnMut(&str)) -> Result<String, String> {
    if let Some(url) = preview_url(id) {
        return Ok(url);
    }
    let npm = npm()?;
    let log = dir.join(DEV_LOG);
    let _ = fs::write(&log, "");
    install_if_needed(&npm, dir, &log, on_stage)?;

    let port = TcpListener::bind("127.0.0.1:0")
        .and_then(|listener| listener.local_addr())
        .map(|addr| addr.port())
        .map_err(|e| format!("Couldn't find a free port for the preview: {e}"))?;
    on_stage("Starting the preview server…");
    let port_arg = port.to_string();
    let mut child = spawn_logged(&npm, &["run", "dev", "--", "--port", &port_arg, "--host", "127.0.0.1"], dir, &log)?;
    let deadline = Instant::now() + START_TIMEOUT;
    loop {
        if TcpStream::connect_timeout(&([127, 0, 0, 1], port).into(), Duration::from_millis(300)).is_ok() {
            break;
        }
        if let Ok(Some(_)) = child.try_wait() {
            return Err(format!("The preview server stopped:\n{}", log_tail(&log)));
        }
        if Instant::now() >= deadline {
            cli::kill_tree(&mut child);
            return Err(format!("The preview server didn't start within {} seconds:\n{}", START_TIMEOUT.as_secs(), log_tail(&log)));
        }
        thread::sleep(Duration::from_millis(300));
    }
    let mut previews = PREVIEWS.lock().map_err(|_| "The preview list is unavailable.")?;
    previews.insert(id.to_string(), Preview { child, port });
    Ok(url_for(port))
}

pub fn stop_preview(id: &str) {
    let preview = PREVIEWS.lock().ok().and_then(|mut previews| previews.remove(id));
    if let Some(mut preview) = preview {
        cli::kill_tree(&mut preview.child);
    }
}

/// Stops every preview server, when the app quits.
pub fn stop_all() {
    let all: Vec<Preview> = PREVIEWS.lock().map(|mut previews| previews.drain().map(|(_, preview)| preview).collect()).unwrap_or_default();
    for mut preview in all {
        cli::kill_tree(&mut preview.child);
    }
}

/* Files */

/// Deletes a site folder. Git marks its objects read-only, which Windows
/// refuses to delete, so those flags are cleared first.
pub fn remove_dir(dir: &Path) -> Result<(), String> {
    if !dir.exists() {
        return Ok(());
    }
    if fs::remove_dir_all(dir).is_ok() {
        return Ok(());
    }
    clear_readonly(dir);
    fs::remove_dir_all(dir).map_err(|e| format!("Couldn't delete {}: {e}", dir.display()))
}

fn clear_readonly(dir: &Path) {
    let Ok(entries) = fs::read_dir(dir) else { return };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            clear_readonly(&path);
        } else if let Ok(meta) = fs::metadata(&path) {
            let mut permissions = meta.permissions();
            if permissions.readonly() {
                #[allow(clippy::permissions_set_readonly_false)]
                permissions.set_readonly(false);
                let _ = fs::set_permissions(&path, permissions);
            }
        }
    }
}

/// Copies a folder tree, leaving out installed packages and build output
/// (the preview reinstalls them), for moving the data folder.
pub fn copy_tree(from: &Path, to: &Path) -> Result<(), String> {
    const SKIP: [&str; 4] = ["node_modules", "dist", ".astro", DEV_LOG];
    fs::create_dir_all(to).map_err(|e| format!("Couldn't create {}: {e}", to.display()))?;
    let entries = fs::read_dir(from).map_err(|e| format!("Couldn't read {}: {e}", from.display()))?;
    for entry in entries.flatten() {
        let name = entry.file_name();
        if SKIP.iter().any(|skip| name == *skip) {
            continue;
        }
        let (source, target) = (entry.path(), to.join(&name));
        if source.is_dir() {
            copy_tree(&source, &target)?;
        } else {
            fs::copy(&source, &target).map_err(|e| format!("Couldn't copy {}: {e}", source.display()))?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scaffold_commits_each_change_and_restores_old_versions() {
        let dir = std::env::temp_dir().join(format!("ge-sites-git-{}", std::process::id()));
        let _ = remove_dir(&dir);
        fs::create_dir_all(&dir).unwrap();
        let lead = LeadInfo { name: "Acme".into(), website: "acme.test".into(), ..Default::default() };
        scaffold(&dir, &lead, "# Snapshot").unwrap();
        assert!(fs::read_to_string(dir.join("_source/lead.md")).unwrap().contains("# Acme"));
        assert_eq!(commit(&dir, "nothing").unwrap(), None);

        let page = dir.join("src/pages/index.astro");
        let original = fs::read_to_string(&page).unwrap();
        fs::write(&page, "new page").unwrap();
        fs::write(dir.join("src/pages/about.astro"), "about").unwrap();
        assert!(commit(&dir, "Build the first version").unwrap().is_some());

        let history = versions(&dir).unwrap();
        assert_eq!(history.len(), 2);
        assert_eq!(history[0].subject, "Build the first version");
        // _source is the app's, not part of the site.
        assert!(!git(&dir, &["ls-files"]).unwrap().contains("_source"));

        restore(&dir, &history[1].hash).unwrap();
        assert_eq!(fs::read_to_string(&page).unwrap(), original);
        assert!(!dir.join("src/pages/about.astro").exists());
        assert_eq!(versions(&dir).unwrap()[0].subject, "Restore \"Start from the Astro + Tailwind starter\"");
        remove_dir(&dir).unwrap();
        assert!(!dir.exists());
    }

    /// Reads a real website and runs the real preview server (network, npm).
    /// Run by hand: cargo test --lib live_site -- --ignored --nocapture
    #[test]
    #[ignore]
    fn live_site_snapshot_scaffold_and_preview() {
        let snapshot = tauri::async_runtime::block_on(snapshot("https://www.python.org"));
        println!("{}", snapshot.chars().take(1200).collect::<String>());
        assert!(snapshot.contains("## Page: https://www.python.org/"));

        let dir = std::env::temp_dir().join(format!("ge-sites-live-{}", std::process::id()));
        let _ = remove_dir(&dir);
        fs::create_dir_all(&dir).unwrap();
        let lead = LeadInfo { name: "Python".into(), website: "python.org".into(), ..Default::default() };
        scaffold(&dir, &lead, &snapshot).unwrap();
        build(&dir, &mut |stage| println!("{stage}")).unwrap();
        assert!(dir.join("dist/index.html").exists());
        let status = github_status();
        println!("gh: {:?} {:?}", status.login, status.problem);
        let url = start_preview("live-test", &dir, &mut |stage| println!("{stage}")).unwrap();
        let page = tauri::async_runtime::block_on(async { reqwest::get(&url).await.unwrap().text().await.unwrap() });
        stop_preview("live-test");
        assert!(page.contains("This site is on its way"), "{page}");
        assert_eq!(preview_url("live-test"), None);
        thread::sleep(Duration::from_secs(1));
        remove_dir(&dir).unwrap();
    }

    /// Asks a real agent CLI to write a file in edit mode.
    /// Run by hand: GE_AGENT=claude cargo test --lib live_agent -- --ignored --nocapture
    #[test]
    #[ignore]
    fn live_agent_edits_files() {
        let provider = std::env::var("GE_AGENT").unwrap_or_else(|_| "claude".into());
        // A long path: agents treat an 8.3 short temp path as outside their folder.
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join(format!("ge-sites-agent-{provider}"));
        let _ = remove_dir(&dir);
        fs::create_dir_all(&dir).unwrap();
        let options = cli::RunOptions { cwd: &dir, timeout: Duration::from_secs(300), allowed_tools: &[], cancel: None, edit_files: true };
        let result = cli::prompt(&provider, "Create a file named hello.txt in the current folder containing exactly: hi", &options, &mut |_| {}).unwrap();
        println!("reply: {} denied: {:?}", result.text, result.denied);
        assert_eq!(fs::read_to_string(dir.join("hello.txt")).unwrap().trim(), "hi");
        remove_dir(&dir).unwrap();
    }

    #[test]
    fn repo_names_are_checked() {
        assert_eq!(valid_repo_name(" acme-site ").unwrap(), "acme-site");
        assert_eq!(valid_repo_name("my-org/acme.site_2").unwrap(), "my-org/acme.site_2");
        for bad in ["", "a b", "a/b/c", ".hidden", "acme?", "/acme"] {
            assert!(valid_repo_name(bad).is_err(), "{bad} should be refused");
        }
    }

    #[test]
    fn pushes_go_to_origin_and_unpushed_versions_are_counted() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join("ge-sites-push-test");
        let _ = remove_dir(&root);
        let (dir, remote) = (root.join("site"), root.join("remote.git"));
        fs::create_dir_all(&dir).unwrap();
        fs::create_dir_all(&remote).unwrap();
        git(&remote, &["init", "-q", "--bare"]).unwrap();
        let lead = LeadInfo { name: "Acme".into(), website: "acme.test".into(), ..Default::default() };
        scaffold(&dir, &lead, "# Snapshot").unwrap();
        assert_eq!(unpushed_count(&dir, None), 1);

        set_remote(&dir, &root.join("remote").display().to_string()).unwrap();
        let pushed = push(&dir).unwrap();
        assert_eq!(git(&remote, &["rev-parse", "main"]).unwrap(), pushed);
        assert_eq!(unpushed_count(&dir, Some(&pushed)), 0);

        fs::write(dir.join("src/pages/about.astro"), "about").unwrap();
        commit(&dir, "Add about").unwrap();
        assert_eq!(unpushed_count(&dir, Some(&pushed)), 1);
        // Setting the remote again (say, after the folder moved) is fine.
        set_remote(&dir, &root.join("remote").display().to_string()).unwrap();
        remove_dir(&root).unwrap();
    }

    #[test]
    fn slugs_are_plain_and_unique() {
        assert_eq!(slugify("  Joe's Plumbing & Heating, LLC "), "joe-s-plumbing-heating-llc");
        assert_eq!(slugify("ঢাকা"), "site");
        let dir = std::env::temp_dir().join(format!("ge-sites-slug-{}", std::process::id()));
        fs::create_dir_all(dir.join("acme")).unwrap();
        assert_eq!(free_slug(&dir, "Acme"), "acme-2");
        fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn pages_yield_text_images_contacts_links_and_brand_colours() {
        let base = Url::parse("https://acme.test/").unwrap();
        let html = r##"<html><head><title>Acme Plumbing</title>
            <meta name="description" content="Plumbers in Leeds">
            <style>.btn{background:#1e40af}.x{color:#1e40af}.y{color:#ffffff}</style></head>
            <body><img src="/logo.png" alt="Acme logo"><img src="/team.jpg">
            <h1>Fast plumbing</h1><p>We fix leaks across Leeds within the hour, day or night.</p>
            <a href="/about">About</a><a href="mailto:hi@acme.test">Mail</a><a href="tel:+441234">Call</a>
            <a href="https://other.test/x">Out</a></body></html>"##;
        let page = extract(html, &base);
        assert_eq!(page.title, "Acme Plumbing");
        assert_eq!(page.description, "Plumbers in Leeds");
        assert_eq!(page.logo.as_deref(), Some("https://acme.test/logo.png"));
        assert_eq!(page.images, vec!["https://acme.test/team.jpg"]);
        assert_eq!(page.headings, vec!["Fast plumbing"]);
        assert_eq!(page.emails, vec!["hi@acme.test"]);
        assert_eq!(page.phones, vec!["+441234"]);
        assert_eq!(page.links, vec![Url::parse("https://acme.test/about").unwrap()]);
        assert_eq!(page.colors, vec!["#1e40af"]);
    }

    #[test]
    fn the_prompt_carries_the_skill_recent_history_and_request() {
        let lead = LeadInfo { name: "Acme".into(), website: "acme.test".into(), ..Default::default() };
        let history: Vec<SiteMessage> = (0..15)
            .map(|i| SiteMessage {
                id: i,
                site_id: "s".into(),
                role: if i % 2 == 0 { "user".into() } else { "assistant".into() },
                content: format!("message {i}"),
                provider: None,
                commit_hash: None,
                created_at: 0,
            })
            .collect();
        let prompt = build_prompt("SKILL", &lead, &history, "Make the hero blue");
        assert!(prompt.starts_with("SKILL"));
        assert!(prompt.contains("**Acme**"));
        assert!(prompt.contains("(3 earlier messages left out.)"));
        assert!(!prompt.contains("message 2\n") && prompt.contains("message 14"));
        assert!(prompt.trim_end().ends_with("Make the hero blue"));
    }
}
