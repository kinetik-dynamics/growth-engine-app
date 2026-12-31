mod analytics;
mod api;
mod cli;
mod db;
mod covers;
mod image;
mod offers;
mod research;
mod signals;
mod plan;
mod sites;
mod store;
mod vercel;

use db::Idea;
use serde::Serialize;
use serde_json::Value;
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use store::{Config, Session};
use tauri::{AppHandle, Emitter, Manager};

/// How long a weekly plan may take before the CLI is stopped.
const PLAN_TIMEOUT: Duration = Duration::from_secs(600);
const TEST_TIMEOUT: Duration = Duration::from_secs(120);

/// Set by `cancel_plan` to stop the plan that is currently generating.
static CANCEL_PLAN: AtomicBool = AtomicBool::new(false);

/// One line of the live activity feed shown while a plan is generating.
#[derive(Clone, Serialize)]
struct PlanProgress {
    /// "stage" | "text" | "tool" | "denied" | "log"
    kind: &'static str,
    message: String,
}

#[derive(Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
enum PlanOutcome {
    Created { ideas: Vec<Idea> },
    /// The agent was refused tools and returned no usable ideas; the user
    /// can allow them and run the plan again.
    PermissionNeeded { provider: String, tools: Vec<String> },
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|elapsed| elapsed.as_millis() as u64)
        .unwrap_or_default()
}

/// After a skill or prompt was saved: rewrites the readable copies in
/// <data folder>/prompts. Best effort; the database already holds the change.
fn prompts_changed<T>(app: &AppHandle, saved: Result<T, String>) -> Result<T, String> {
    if saved.is_ok()
        && let Err(error) = store::export_prompts(app)
    {
        eprintln!("{error}");
    }
    saved
}

fn signed_in(app: &AppHandle) -> Result<Config, String> {
    store::load_config(app)?.ok_or_else(|| "You're signed out. Activate the app with a token first.".to_string())
}

fn text(value: &Value) -> Option<String> {
    value.as_str().map(str::to_string)
}

fn report(app: &AppHandle, kind: &'static str, message: impl Into<String>) {
    let _ = app.emit("plan-progress", PlanProgress { kind, message: message.into() });
}

fn report_progress(app: &AppHandle, progress: cli::Progress) {
    match progress {
        cli::Progress::Text(text) => report(app, "text", text),
        cli::Progress::Tool(tool) => report(app, "tool", format!("Using tool: {tool}")),
        cli::Progress::Denied { tool, message } => {
            report(app, "denied", format!("Permission denied for \"{tool}\". {message}"))
        }
        cli::Progress::Log(line) => report(app, "log", line),
    }
}

#[tauri::command]
fn get_session(app: AppHandle) -> Result<Option<Session>, String> {
    Ok(store::load_config(&app)?.map(|config| config.session))
}

/// Verifies the token against the server and remembers it.
#[tauri::command]
async fn login(app: AppHandle, base_url: String, token: String) -> Result<Session, String> {
    let base_url = api::normalize_base_url(&base_url)?;
    let token = token.trim().to_string();
    if token.is_empty() {
        return Err("Paste your access token to continue.".into());
    }

    let me = api::get(&base_url, &token, "/api/me").await?;
    let session = Session {
        base_url,
        user_name: text(&me["user"]["name"]).unwrap_or_default(),
        user_email: text(&me["user"]["email"]).unwrap_or_default(),
        company_name: text(&me["company"]["name"]),
        website_url: text(&me["company"]["website_url"]),
    };
    store::save_config(&app, &Config { token, session: session.clone() })?;
    Ok(session)
}

#[tauri::command]
fn logout(app: AppHandle) -> Result<(), String> {
    store::clear_config(&app)
}

#[tauri::command]
#[allow(clippy::too_many_arguments)]
async fn list_offers(
    app: AppHandle,
    page: Option<u32>,
    search: Option<String>,
    icp_id: Option<u32>,
    pricing: Option<String>,
    source: Option<String>,
    sort: Option<String>,
) -> Result<Value, String> {
    let config = signed_in(&app)?;
    let mut query = vec![("page", page.unwrap_or(1).max(1).to_string())];
    if let Some(icp_id) = icp_id {
        query.push(("icp_id", icp_id.to_string()));
    }
    // The server validates these values, so they are passed through as-is.
    for (key, value) in [("search", search), ("pricing", pricing), ("source", source), ("sort", sort)] {
        if let Some(value) = value.map(|value| value.trim().to_string()).filter(|value| !value.is_empty()) {
            query.push((key, value));
        }
    }
    // The server answers `{ offers, meta, stats, icp_options, company }`: one page, newest first by default.
    api::get_query(&config.session.base_url, &config.token, "/api/offers", &query).await
}

/// One of the main site's read-only pages, as the JSON its `/api/app/*` endpoint sends.
#[tauri::command]
async fn site_page(app: AppHandle, page: String) -> Result<Value, String> {
    const PAGES: [&str; 6] = ["overview", "icps", "proof", "publish", "queue", "pipeline"];
    if !PAGES.contains(&page.as_str()) {
        return Err(format!("Unknown page: {page}"));
    }
    let config = signed_in(&app)?;
    let mut result = api::get(&config.session.base_url, &config.token, &format!("/api/app/{page}")).await?;
    if page == "queue" {
        if let Some(items) = result["items"].as_array_mut() {
            overlay_pending(&app, items)?;
        }
    }
    if page == "publish" {
        if let Ok(conn) = store::database(&app) {
            if let Some(posts) = result["posts"].as_array_mut() {
                for post in posts {
                    if let Some(post_id) = post["id"].as_str() {
                        if let Ok(Some((pid, url))) = db::get_post_platform_id(&conn, post_id) {
                            if post["platformPostId"].is_null() && post["platform_post_id"].is_null() {
                                post["platformPostId"] = Value::String(pid);
                            }
                            if post["postUrl"].is_null() && post["post_url"].is_null() {
                                if let Some(url) = url {
                                    post["postUrl"] = Value::String(url);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    Ok(result)
}

#[tauri::command]
fn offer_idea_counts(app: AppHandle) -> Result<Vec<db::OfferIdeaCount>, String> {
    db::offer_idea_counts(&store::database(&app)?)
}

#[tauri::command]
async fn detect_clis() -> Result<Vec<cli::CliStatus>, String> {
    tauri::async_runtime::spawn_blocking(cli::detect_all)
        .await
        .map_err(|e| e.to_string())
}

/// Runs a one-word prompt through the CLI to prove it is signed in and working.
#[tauri::command]
async fn test_cli(app: AppHandle, provider: String) -> Result<String, String> {
    let workspace = store::workspace_dir(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        let options = cli::RunOptions { cwd: &workspace, timeout: TEST_TIMEOUT, allowed_tools: &[], cancel: None, edit_files: false };
        cli::prompt(&provider, "Reply with only the word OK and nothing else.", &options, &mut |_| {})
            .map(|result| result.text)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
fn list_permissions(app: AppHandle) -> Result<Vec<db::Permission>, String> {
    db::list_permissions(&store::database(&app)?)
}

#[tauri::command]
fn grant_permissions(app: AppHandle, provider: String, tools: Vec<String>) -> Result<(), String> {
    db::grant_permissions(&store::database(&app)?, &provider, &tools)
}

#[tauri::command]
fn revoke_permission(app: AppHandle, provider: String, tool: String) -> Result<(), String> {
    db::revoke_permission(&store::database(&app)?, &provider, &tool)
}

/* Idea skills */

const SKILL_NAME_MAX: usize = 80;

/// Trims the name and content of a skill being saved, and checks both.
fn checked_skill(name: &str, content: &str) -> Result<(String, String), String> {
    let name = name.trim();
    if name.is_empty() {
        return Err("Give the skill a name.".into());
    }
    if name.chars().count() > SKILL_NAME_MAX {
        return Err(format!("Keep the skill name under {SKILL_NAME_MAX} characters."));
    }
    if content.trim().is_empty() {
        return Err("Write the skill's instructions first.".into());
    }
    Ok((name.to_string(), content.to_string()))
}

#[tauri::command]
fn list_skills(app: AppHandle) -> Result<Vec<db::Skill>, String> {
    db::list_skills(&store::database(&app)?)
}

#[tauri::command]
fn create_skill(app: AppHandle, name: String, content: String) -> Result<db::Skill, String> {
    let (name, content) = checked_skill(&name, &content)?;
    prompts_changed(&app, db::create_skill(&store::database(&app)?, &name, &content, now_ms()))
}

#[tauri::command]
fn update_skill(app: AppHandle, id: String, name: String, content: String) -> Result<db::Skill, String> {
    let (name, content) = checked_skill(&name, &content)?;
    prompts_changed(&app, db::update_skill(&store::database(&app)?, &id, &name, &content, now_ms()))
}

#[tauri::command]
fn delete_skill(app: AppHandle, id: String) -> Result<(), String> {
    prompts_changed(&app, db::delete_skill(&store::database(&app)?, &id))
}

#[tauri::command]
fn set_default_skill(app: AppHandle, id: String) -> Result<(), String> {
    db::set_default_skill(&store::database(&app)?, &id)
}

/// The built-in skill text, for starting a new skill from a template.
#[tauri::command]
fn skill_template() -> String {
    store::DEFAULT_SKILL.to_string()
}

#[tauri::command]
fn list_offer_skills(app: AppHandle) -> Result<Vec<db::Skill>, String> {
    db::list_offer_skills(&store::database(&app)?)
}

#[tauri::command]
fn create_offer_skill(app: AppHandle, name: String, content: String) -> Result<db::Skill, String> {
    let (name, content) = checked_skill(&name, &content)?;
    prompts_changed(&app, db::create_offer_skill(&store::database(&app)?, &name, &content, now_ms()))
}

#[tauri::command]
fn update_offer_skill(app: AppHandle, id: String, name: String, content: String) -> Result<db::Skill, String> {
    let (name, content) = checked_skill(&name, &content)?;
    prompts_changed(&app, db::update_offer_skill(&store::database(&app)?, &id, &name, &content, now_ms()))
}

#[tauri::command]
fn delete_offer_skill(app: AppHandle, id: String) -> Result<(), String> {
    prompts_changed(&app, db::delete_offer_skill(&store::database(&app)?, &id))
}

/// The built-in offer skill text, for starting a new offer skill from a template.
#[tauri::command]
fn offer_skill_template() -> String {
    store::DEFAULT_OFFER_SKILL.to_string()
}

#[tauri::command]
fn list_channel_skills(app: AppHandle) -> Result<Vec<db::ChannelSkill>, String> {
    db::channel_skills(&store::database(&app)?)
}

#[tauri::command]
fn set_channel_skill(app: AppHandle, channel_id: String, skill_id: Option<String>) -> Result<(), String> {
    db::set_channel_skill(&store::database(&app)?, &channel_id, skill_id.as_deref())
}

/* Image API */

const IMAGE_API_SETTING: &str = "image_api";

fn image_api(app: &AppHandle) -> Result<Option<image::ImageApi>, String> {
    let raw = db::get_setting(&store::database(app)?, IMAGE_API_SETTING)?;
    Ok(raw
        .and_then(|raw| serde_json::from_str::<image::ImageApi>(&raw).ok())
        .filter(|api| !api.api_key.trim().is_empty()))
}

/// What Settings shows about the image API. The key itself never leaves
/// the backend; only its last characters are shown.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ImageApiStatus {
    provider: String,
    model: String,
    configured: bool,
    key_hint: Option<String>,
}

#[tauri::command]
fn get_image_api(app: AppHandle) -> Result<ImageApiStatus, String> {
    Ok(match image_api(&app)? {
        Some(api) => {
            let key: Vec<char> = api.api_key.trim().chars().collect();
            let tail: String = key[key.len().saturating_sub(4)..].iter().collect();
            ImageApiStatus { provider: api.provider, model: api.model, configured: true, key_hint: Some(format!("••••{tail}")) }
        }
        None => ImageApiStatus {
            provider: "gemini".into(),
            model: image::default_model("gemini").into(),
            configured: false,
            key_hint: None,
        },
    })
}

/// Saves the image API. A blank key keeps the saved one.
#[tauri::command]
fn save_image_api(app: AppHandle, provider: String, model: String, api_key: Option<String>) -> Result<ImageApiStatus, String> {
    if !image::is_provider(&provider) {
        return Err("Pick Google Gemini or OpenAI.".into());
    }
    let api_key = match api_key.map(|key| key.trim().to_string()).filter(|key| !key.is_empty()) {
        Some(key) => key,
        None => image_api(&app)?
            .map(|api| api.api_key)
            .ok_or("Paste the API key first.")?,
    };
    let model = match model.trim() {
        "" => image::default_model(&provider).to_string(),
        model => model.to_string(),
    };
    let saved = serde_json::to_string(&image::ImageApi { provider, model, api_key }).map_err(|e| e.to_string())?;
    db::set_setting(&store::database(&app)?, IMAGE_API_SETTING, Some(&saved))?;
    get_image_api(app)
}

#[tauri::command]
fn remove_image_api(app: AppHandle) -> Result<ImageApiStatus, String> {
    db::set_setting(&store::database(&app)?, IMAGE_API_SETTING, None)?;
    get_image_api(app)
}

/// Draws one test image so the user knows the key and model work.
#[tauri::command]
async fn test_image_api(app: AppHandle) -> Result<String, String> {
    let api = image_api(&app)?.ok_or("Save an API key first.")?;
    let picture = image::generate(&api, "A small potted plant on a clean desk, soft daylight.").await?;
    Ok(image::to_data_url(&picture.bytes, picture.extension))
}

/* Cover images of ideas */

/// Points the idea at a new image file and removes the one it replaced.
/// `design` is what the image was drawn from, if it came from a template.
fn attach_image(app: &AppHandle, id: &str, picture: Option<&image::Picture>, design: Option<&Value>) -> Result<Idea, String> {
    let file = picture.map(|picture| store::save_image(app, id, picture, now_ms())).transpose()?;
    let (idea, previous) = db::set_idea_image(&store::database(app)?, id, file.as_deref(), design)?;
    if let Some(previous) = previous.filter(|previous| Some(previous) != file.as_ref()) {
        store::delete_image(app, &previous);
    }
    Ok(idea)
}

/// The idea's cover image as a data URL, if it has one.
#[tauri::command]
fn idea_image(app: AppHandle, id: String) -> Result<Option<String>, String> {
    match db::get_idea(&store::database(&app)?, &id)?.image_file {
        Some(file) => store::read_image(&app, &file),
        None => Ok(None),
    }
}

/// Saves an image the user picked as the idea's cover image.
#[tauri::command]
fn set_idea_image(app: AppHandle, id: String, data_url: String) -> Result<Idea, String> {
    let picture = image::from_data_url(&data_url)?;
    attach_image(&app, &id, Some(&picture), None)
}

#[tauri::command]
fn remove_idea_image(app: AppHandle, id: String) -> Result<Idea, String> {
    attach_image(&app, &id, None, None)
}

/// A channel's own image as a data URL, if it has one. A video is too large
/// for that: it comes as its path, which the UI may load from then on.
#[tauri::command]
fn channel_image(app: AppHandle, id: String, channel_id: String) -> Result<Option<String>, String> {
    match db::get_idea(&store::database(&app)?, &id)?.channel_images.get(&channel_id) {
        Some(file) if image::is_video(file) => {
            let Some(path) = store::image_path(&app, file)? else {
                return Ok(None);
            };
            app.asset_protocol_scope().allow_file(&path).map_err(|e| e.to_string())?;
            Ok(Some(path.display().to_string()))
        }
        Some(file) => store::read_image(&app, file),
        None => Ok(None),
    }
}

/// Points one channel at its own image file and removes the one it replaced.
fn attach_channel_image(
    app: &AppHandle,
    id: &str,
    channel_id: &str,
    picture: Option<&image::Picture>,
    design: Option<&Value>,
) -> Result<Idea, String> {
    let file = picture.map(|picture| store::save_image(app, id, picture, now_ms())).transpose()?;
    use_channel_file(app, id, channel_id, file, design)
}

fn use_channel_file(app: &AppHandle, id: &str, channel_id: &str, file: Option<String>, design: Option<&Value>) -> Result<Idea, String> {
    let (idea, previous) = db::set_channel_image(&store::database(app)?, id, channel_id, file.as_deref(), design)?;
    if let Some(previous) = previous.filter(|previous| Some(previous) != file.as_ref()) {
        store::delete_image(app, &previous);
    }
    Ok(idea)
}

/// Saves an image the user picked for one channel, used there instead of the cover.
#[tauri::command]
fn set_channel_image(app: AppHandle, id: String, channel_id: String, data_url: String) -> Result<Idea, String> {
    let picture = image::from_data_url(&data_url)?;
    attach_channel_image(&app, &id, &channel_id, Some(&picture), None)
}

/// Lets the user pick an MP4 for a story or reel; `None` when cancelled.
#[tauri::command]
async fn pick_channel_video(app: AppHandle, id: String, channel_id: String) -> Result<Option<Idea>, String> {
    use tauri_plugin_dialog::DialogExt;

    if !image::takes_video(&channel_id) {
        return Err("Only a Facebook story or reel can have a video.".into());
    }
    let Some(picked) = app.dialog().file().set_title("Pick a vertical video").add_filter("MP4 video", &["mp4"]).blocking_pick_file() else {
        return Ok(None);
    };
    let path = picked.into_path().map_err(|e| e.to_string())?;
    let file = store::copy_video(&app, &id, &path, now_ms())?;
    use_channel_file(&app, &id, &channel_id, Some(file), None).map(Some)
}

#[tauri::command]
fn remove_channel_image(app: AppHandle, id: String, channel_id: String) -> Result<Idea, String> {
    attach_channel_image(&app, &id, &channel_id, None, None)
}

/// Saves an image drawn from a template, as the cover or as one channel's
/// own image or video, with its design so it can be edited again.
#[tauri::command]
fn set_designed_image(app: AppHandle, id: String, channel_id: Option<String>, data_url: String, design: Value) -> Result<Idea, String> {
    match channel_id {
        Some(channel_id) => {
            let media = image::from_data_url_for(&channel_id, &data_url)?;
            attach_channel_image(&app, &id, &channel_id, Some(&media), Some(&design))
        }
        None => attach_image(&app, &id, Some(&image::from_data_url(&data_url)?), Some(&design)),
    }
}

/* Cover templates */

#[tauri::command]
fn list_cover_templates(app: AppHandle) -> Result<Vec<db::CoverTemplate>, String> {
    db::list_cover_templates(&store::database(&app)?)
}

/// Creates a template, or updates the one with `id`.
#[tauri::command]
fn save_cover_template(app: AppHandle, id: Option<String>, name: String, design: Value) -> Result<Vec<db::CoverTemplate>, String> {
    let name = name.trim();
    if name.is_empty() {
        return Err("Give the template a name.".into());
    }
    if !design.is_object() {
        return Err("The template's design couldn't be read.".into());
    }
    let now = now_ms();
    let conn = store::database(&app)?;
    db::save_cover_template(&conn, &id.unwrap_or_else(|| format!("template-{now}")), name, &design, now)?;
    db::list_cover_templates(&conn)
}

#[tauri::command]
fn delete_cover_template(app: AppHandle, id: String) -> Result<Vec<db::CoverTemplate>, String> {
    let conn = store::database(&app)?;
    db::delete_cover_template(&conn, &id)?;
    db::list_cover_templates(&conn)
}

#[tauri::command]
fn list_custom_templates(app: AppHandle) -> Result<Vec<db::CustomTemplate>, String> {
    db::list_custom_templates(&store::database(&app)?)
}

/// Pictures inside the file are text too, so this leaves room for a few.
const MAX_TEMPLATE_BYTES: usize = 8 * 1024 * 1024;

/// Asks for a folder and lists the HTML files right in it; `None` when cancelled.
#[tauri::command]
async fn pick_template_folder(app: AppHandle) -> Result<Option<Vec<String>>, String> {
    use tauri_plugin_dialog::DialogExt;

    let Some(picked) = app.dialog().file().set_title("Pick a folder with templates").blocking_pick_folder() else {
        return Ok(None);
    };
    let folder = picked.into_path().map_err(|e| e.to_string())?;
    let entries = std::fs::read_dir(&folder).map_err(|e| format!("Couldn't open the folder: {e}"))?;
    let files = entries
        .filter_map(|entry| entry.ok().map(|entry| entry.path()))
        .filter(|path| path.is_file() && is_html(path))
        .map(|path| path.display().to_string())
        .collect();
    Ok(Some(files))
}

fn is_html(path: &std::path::Path) -> bool {
    path.extension().is_some_and(|extension| extension.eq_ignore_ascii_case("html") || extension.eq_ignore_ascii_case("htm"))
}

/// The text of one file from the picked folder. Read one by one, because each can be a few MB.
#[tauri::command]
async fn read_template_file(path: String) -> Result<String, String> {
    let path = std::path::Path::new(&path);
    if !is_html(path) {
        return Err("Pick an .html file.".into());
    }
    let size = std::fs::metadata(path).map_err(|e| format!("Couldn't read the file: {e}"))?.len();
    if size > MAX_TEMPLATE_BYTES as u64 {
        return Err("The file is larger than 8 MB. Use smaller pictures in it.".into());
    }
    let bytes = std::fs::read(path).map_err(|e| format!("Couldn't read the file: {e}"))?;
    Ok(String::from_utf8_lossy(&bytes).trim_start_matches('\u{feff}').to_string())
}

/// Keeps an HTML file as a new template and returns its id. The UI has checked what is in it.
#[tauri::command]
fn add_custom_template(
    app: AppHandle,
    name: String,
    category: String,
    industries: Vec<String>,
    styles: Vec<String>,
    html: String,
) -> Result<String, String> {
    let name = name.trim();
    if name.is_empty() {
        return Err("Give the template a name.".into());
    }
    if html.len() > MAX_TEMPLATE_BYTES {
        return Err("The file is larger than 8 MB. Use smaller pictures in it.".into());
    }
    db::add_custom_template(&store::database(&app)?, name, &category, &industries, &styles, &html, now_ms())
}

#[tauri::command]
fn delete_custom_template(app: AppHandle, id: String) -> Result<(), String> {
    db::delete_custom_template(&mut store::database(&app)?, &id)
}

#[tauri::command]
fn template_asset(app: AppHandle, file: String) -> Result<Option<String>, String> {
    store::read_template_asset(&app, &file)
}

#[tauri::command]
fn add_template_asset(app: AppHandle, data_url: String) -> Result<String, String> {
    store::save_template_asset(&app, &image::from_data_url(&data_url)?, now_ms())
}

/// Saves a finished picture or video with a native save dialog; `None` when cancelled.
#[tauri::command]
async fn save_media(app: AppHandle, name: String, data_url: String) -> Result<Option<String>, String> {
    use base64::Engine;
    use tauri_plugin_dialog::DialogExt;

    let (_, data) = data_url.split_once(";base64,").ok_or("That file couldn't be read.")?;
    let bytes = base64::engine::general_purpose::STANDARD.decode(data).map_err(|_| "That file couldn't be read.")?;
    let extension = name.rsplit('.').next().unwrap_or("png").to_string();
    let picked =
        app.dialog().file().set_title("Save cover").set_file_name(&name).add_filter(extension.to_uppercase(), &[&extension]).blocking_save_file();
    let Some(picked) = picked else {
        return Ok(None);
    };
    let path = picked.into_path().map_err(|e| e.to_string())?;
    std::fs::write(&path, bytes).map_err(|e| format!("Couldn't save the file: {e}"))?;
    Ok(Some(path.display().to_string()))
}

/// Asks the AI agent for the words of a cover template, for a few posts at
/// once. `cancel_plan` stops it.
#[tauri::command]
async fn write_cover_texts(
    app: AppHandle,
    provider: String,
    fields: Vec<covers::Field>,
    posts: Vec<covers::Post>,
) -> Result<Vec<covers::Written>, String> {
    if fields.is_empty() || posts.is_empty() || posts.len() > covers::MAX_POSTS {
        return Err(format!("Ask for texts for 1 to {} posts.", covers::MAX_POSTS));
    }
    CANCEL_PLAN.store(false, Ordering::Relaxed);
    let run = run_agent(&app, &provider, covers::build_prompt(&fields, &posts), Vec::new()).await?;
    covers::parse(&run.text, &fields, &posts)
}

/// Draws the idea's cover image from `prompt` (its saved brief when blank).
#[tauri::command]
async fn generate_idea_image(app: AppHandle, id: String, prompt: Option<String>) -> Result<Idea, String> {
    let api = image_api(&app)?.ok_or("Add an image API key in Settings > Image API first.")?;
    let idea = db::get_idea(&store::database(&app)?, &id)?;
    let prompt = prompt
        .filter(|prompt| !prompt.trim().is_empty())
        .or(idea.image_prompt)
        .filter(|prompt| !prompt.trim().is_empty())
        .ok_or("Write a cover image brief first.")?;
    let picture = image::generate(&api, &prompt).await?;
    attach_image(&app, &id, Some(&picture), None)
}

#[tauri::command]
fn list_ideas(app: AppHandle, tab: String, page: Option<u32>) -> Result<db::IdeaPage, String> {
    db::list_ideas_page(&store::database(&app)?, tab == "sent", page.unwrap_or(1), db::IDEAS_PER_PAGE)
}

#[tauri::command]
fn add_idea(app: AppHandle, title: String) -> Result<Idea, String> {
    let title = title.trim().to_string();
    if title.is_empty() {
        return Err("Type an idea first.".into());
    }
    let idea = Idea::manual(title, now_ms());
    db::insert_ideas(&mut store::database(&app)?, std::slice::from_ref(&idea))?;
    Ok(idea)
}

#[tauri::command]
fn delete_idea(app: AppHandle, id: String) -> Result<(), String> {
    db::delete_idea(&store::database(&app)?, &id)
}

/// Saves the edits made on an idea's page.
#[tauri::command]
fn update_idea(app: AppHandle, mut idea: db::IdeaEdit) -> Result<Idea, String> {
    idea.title = idea.title.trim().to_string();
    if idea.title.is_empty() {
        return Err("The idea needs a title.".into());
    }
    db::update_idea(&store::database(&app)?, &idea)
}

/// Sends the saved idea to the main site's Ideas page. Sending again
/// updates the copy there instead of adding a second one.
#[tauri::command]
async fn send_idea(app: AppHandle, id: String) -> Result<Idea, String> {
    let config = signed_in(&app)?;
    upload_idea(&app, &config, &id).await
}

/// Puts the local idea on the main site (or updates it there) and returns
/// it with its remote id.
async fn upload_idea(app: &AppHandle, config: &Config, id: &str) -> Result<Idea, String> {
    let idea = db::get_idea(&store::database(app)?, id)?;
    let blank = |value: &str| if value.trim().is_empty() { None } else { Some(value.to_string()) };
    // The app owns the cover image: sending without one removes it there too.
    let image = match &idea.image_file {
        Some(file) => store::read_image(app, file)?,
        None => None,
    };
    // Read before anything is sent, so an unreadable file stops the send.
    let mut channel_images = Vec::new();
    let mut channel_videos = Vec::new();
    for channel in &idea.publish_channels {
        if let Some(file) = idea.channel_images.get(&channel.id) {
            if image::is_video(file) {
                if let Some(path) = store::image_path(app, file)? {
                    let bytes = std::fs::read(path).map_err(|e| format!("Couldn't read the video: {e}"))?;
                    channel_videos.push((channel.id.clone(), bytes));
                }
            } else if let Some(image) = store::read_image(app, file)? {
                channel_images.push((channel.id.clone(), image));
            }
        }
    }

    let body = serde_json::json!({
        "image": image,
        "image_channels": channel_images.iter().map(|(channel, _)| channel).chain(channel_videos.iter().map(|(channel, _)| channel)).collect::<Vec<_>>(),
        "external_id": idea.id,
        "offer_id": idea.offer_id,
        "title": idea.title,
        "short_notes": blank(&idea.short_notes),
        "pain_addressed": blank(&idea.pain_addressed),
        "target_keyword": blank(&idea.target_keyword),
        "pattern": blank(&idea.pattern),
        "tag": blank(&idea.tag),
        "target_channel_id": idea.channel_id,
        "target_channel_name": idea.channel_name,
        "target_platform": idea.channel_platform,
        "topic_title": idea.topic_title,
        "topic_description": idea.topic_description,
        "suggested_draft": blank(&idea.suggested_draft),
        "image_prompt": idea.image_prompt,
        "provider": idea.provider,
        "planned_date": idea.scheduled_date,
        "planned_time": idea.scheduled_time,
    });
    let response = api::post(&config.session.base_url, &config.token, "/api/ideas", &body).await?;

    let sent = db::mark_sent(&store::database(app)?, id, response["idea"]["id"].as_i64(), now_ms())?;

    // An older main site ignores these choices and would post the cover everywhere.
    let picks_images = !channel_images.is_empty() || sent.publish_channels.iter().any(|channel| !channel.with_image);
    if picks_images && response["channelImages"] != true {
        return Err("The main site can't set images per channel yet. Update it, or turn the image on and use the cover for every channel.".into());
    }
    if !channel_videos.is_empty() && response["channelVideos"] != true {
        return Err("The main site can't take videos yet. Update it, or take the video off this post.".into());
    }
    for (channel, bytes) in &channel_videos {
        upload_video(config, remote_id_of(&sent)?, channel, bytes).await?;
    }
    if !channel_images.is_empty() {
        let path = format!("/api/ideas/{}/channel-images", remote_id_of(&sent)?);
        for (channel, image) in &channel_images {
            let body = serde_json::json!({ "channel": channel, "image": image });
            api::post_slow(&config.session.base_url, &config.token, &path, &body, 60).await?;
        }
    }
    Ok(sent)
}

/// Sends a video in parts, so its size isn't bound by the server's upload
/// limit. The first part is small: a video the site already has ends there.
async fn upload_video(config: &Config, remote_id: i64, channel: &str, bytes: &[u8]) -> Result<(), String> {
    use base64::Engine;
    use sha1::{Digest, Sha1};
    const FIRST_PART: usize = 64 * 1024;
    const PART: usize = 3 * 1024 * 1024;

    let hash: String = Sha1::digest(bytes).iter().map(|byte| format!("{byte:02x}")).collect();
    let path = format!("/api/ideas/{remote_id}/channel-videos");
    let mut offset = 0;
    // Twice the parts it takes: room for some to be sent again, but no endless loop.
    for _ in 0..(bytes.len() / PART + 2) * 2 {
        let end = bytes.len().min(offset + if offset == 0 { FIRST_PART } else { PART });
        let body = serde_json::json!({
            "channel": channel,
            "hash": hash,
            "size": bytes.len(),
            "offset": offset,
            "data": base64::engine::general_purpose::STANDARD.encode(&bytes[offset..end]),
        });
        let answer = api::post_slow(&config.session.base_url, &config.token, &path, &body, 120).await?;
        if answer["saved"] == true {
            return Ok(());
        }
        offset = answer["received"].as_u64().map(|received| received as usize).filter(|received| *received < bytes.len()).unwrap_or(0);
    }
    Err("The video couldn't be sent to the main site. Try again.".into())
}

fn non_empty(value: &str) -> Option<String> {
    (!value.is_empty()).then(|| value.to_string())
}

fn remote_id_of(idea: &Idea) -> Result<i64, String> {
    idea.remote_id
        .ok_or_else(|| "The main site didn't return an id for this idea. Send it again.".to_string())
}

/// The channels the main site can publish to.
#[tauri::command]
async fn list_channels(app: AppHandle) -> Result<Value, String> {
    let config = signed_in(&app)?;
    api::get(&config.session.base_url, &config.token, "/api/channels").await
}

/// The main site's copy of a sent idea, with its saved posts.
#[tauri::command]
async fn get_remote_idea(app: AppHandle, remote_id: i64) -> Result<Value, String> {
    let config = signed_in(&app)?;
    api::get(&config.session.base_url, &config.token, &format!("/api/ideas/{remote_id}")).await
}

#[tauri::command]
fn list_patterns(app: AppHandle) -> Result<Vec<String>, String> {
    db::list_patterns(&store::database(&app)?)
}

/// The main site's "Send" on its Write post page: the idea is sent (or
/// updated) first, then its post joins the publish queue on every picked
/// channel at its scheduled time.
#[tauri::command]
async fn publish_idea(app: AppHandle, id: String) -> Result<Idea, String> {
    let config = signed_in(&app)?;
    let idea = upload_idea(&app, &config, &id).await?;
    if idea.publish_channels.is_empty() {
        return Err("Pick at least one channel to publish to.".into());
    }
    if idea.suggested_draft.trim().is_empty() {
        return Err("Write the post before sending it.".into());
    }

    let body = serde_json::json!({
        "action": "send",
        "text": idea.suggested_draft,
        "pattern": if idea.pattern.is_empty() { None } else { Some(&idea.pattern) },
        "channels": idea.publish_channels.iter().map(|channel| serde_json::json!({
            "id": channel.id,
            "scheduled_date": channel.scheduled_date,
            "scheduled_time": channel.scheduled_time,
            "with_image": channel.with_image,
        })).collect::<Vec<_>>(),
    });
    let path = format!("/api/ideas/{}/posts", remote_id_of(&idea)?);
    api::post(&config.session.base_url, &config.token, &path, &body).await?;

    db::mark_published(&store::database(&app)?, &id, now_ms())
}

/// One idea picked on the bulk publish page, when it goes out and on which channels.
#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct BulkIdea {
    id: String,
    scheduled_date: String,
    scheduled_time: String,
    channels: Vec<String>,
}

/// The main site's "Send all" on its bulk publish page: every idea is sent
/// (or updated) first, then their posts are queued. Each idea picks its own
/// channels, so one bulk request goes out per distinct set of channels.
#[tauri::command]
async fn publish_ideas(app: AppHandle, ideas: Vec<BulkIdea>) -> Result<Vec<Idea>, String> {
    if ideas.is_empty() {
        return Err("Pick at least one idea to publish.".into());
    }
    if ideas.iter().any(|picked| picked.channels.is_empty()) {
        return Err("Pick at least one channel for every idea.".into());
    }
    let config = signed_in(&app)?;

    // Sorted channel set → the ideas going out on exactly those channels.
    let mut groups: Vec<(Vec<String>, Vec<serde_json::Value>)> = Vec::new();
    for picked in &ideas {
        let idea = upload_idea(&app, &config, &picked.id).await?;
        let entry = serde_json::json!({
            "id": remote_id_of(&idea)?,
            "text": if idea.suggested_draft.trim().is_empty() { None } else { Some(&idea.suggested_draft) },
            "scheduled_date": picked.scheduled_date,
            "scheduled_time": picked.scheduled_time,
            "channels_without_image": idea.publish_channels.iter().filter(|channel| !channel.with_image).map(|channel| &channel.id).collect::<Vec<_>>(),
        });
        let mut channels = picked.channels.clone();
        channels.sort();
        channels.dedup();
        match groups.iter_mut().find(|(set, _)| *set == channels) {
            Some((_, entries)) => entries.push(entry),
            None => groups.push((channels, vec![entry])),
        }
    }

    for (channels, entries) in &groups {
        let body = serde_json::json!({ "action": "send", "channels": channels, "ideas": entries });
        api::post(&config.session.base_url, &config.token, "/api/ideas/posts/bulk", &body).await?;
    }

    let conn = store::database(&app)?;
    let published_at = now_ms();
    ideas.iter().map(|picked| db::mark_published(&conn, &picked.id, published_at)).collect()
}

/// Stops the plan that is currently generating, if any.
#[tauri::command]
fn cancel_plan() {
    CANCEL_PLAN.store(true, Ordering::Relaxed);
}

/// Asks the chosen AI CLI for one idea per requested post, based on the
/// focus offer and the saved skill, then stores them. Progress is emitted
/// as `plan-progress` events while it runs.
#[tauri::command]
async fn generate_plan(app: AppHandle, request: plan::PlanRequest) -> Result<PlanOutcome, String> {
    if request.slots.is_empty() {
        return Err("Add at least one post to plan.".into());
    }
    if request.offer_ids.is_empty() {
        return Err("Pick at least one focus offer.".into());
    }
    CANCEL_PLAN.store(false, Ordering::Relaxed);
    let config = signed_in(&app)?;
    let base_url = &config.session.base_url;
    let agent = cli::provider_name(&request.provider);

    report(&app, "stage", format!("Loading the offers and company profile from {base_url}"));
    // Each fetched on its own: the offers list is paginated, so a pick may be on any page.
    let mut offers = Vec::with_capacity(request.offer_ids.len());
    for offer_id in &request.offer_ids {
        let offer = api::get(base_url, &config.token, &format!("/api/offers/{offer_id}"))
            .await
            .map_err(|error| {
                if error.contains(" 404 ") {
                    "One of the picked offers no longer exists on the server. Go back and pick again.".to_string()
                } else {
                    error
                }
            })?["offer"]
            .clone();
        offers.push(offer);
    }
    let company = api::get(base_url, &config.token, "/api/me").await?["company"].clone();
    let offer_names: Vec<Option<String>> = offers.iter().map(|offer| text(&offer["name"])).collect();
    let slot_offers = plan::slot_offers(request.slots.len(), offers.len());

    let image_api = if request.with_images && request.generate_images {
        Some(image_api(&app)?.ok_or("Add an image API key in Settings > Image API, or pick \"Write image prompts only\".")?)
    } else {
        None
    };

    let (existing_titles, allowed_tools, skills, slot_skills) = {
        let conn = store::database(&app)?;
        let (skills, slot_skills) = plan_skills(&conn, &request)?;
        (db::recent_idea_titles(&conn, 40)?, db::allowed_tools(&conn, &request.provider)?, skills, slot_skills)
    };
    let skill_names: Vec<String> = skills.iter().map(|skill| skill.name.clone()).collect();
    let topic = request.topic();
    let prompt = plan::build_prompt(
        &skills,
        &slot_skills,
        &company,
        &offers,
        &slot_offers,
        &request.slots,
        topic.as_ref(),
        request.with_images,
        &existing_titles,
    );
    let (topic_title, topic_description) = match &topic {
        Some(topic) => (non_empty(topic.title), non_empty(topic.description)),
        None => (None, None),
    };
    report(
        &app,
        "stage",
        format!(
            "Built the brief: offers {}, skills {}, {} slots ({} characters)",
            offer_names.iter().map(|name| format!("\"{}\"", name.as_deref().unwrap_or("?"))).collect::<Vec<_>>().join(", "),
            skill_names.iter().map(|name| format!("\"{name}\"")).collect::<Vec<_>>().join(", "),
            request.slots.len(),
            prompt.chars().count()
        ),
    );
    if !allowed_tools.is_empty() {
        report(&app, "stage", format!("{agent} may use: {}", allowed_tools.join(", ")));
    }

    report(&app, "stage", format!("Started {agent}. Waiting for it to write {} ideas…", request.slots.len()));
    let run = run_agent(&app, &request.provider, prompt, allowed_tools).await?;

    report(&app, "stage", format!("{agent} finished. Reading the ideas"));
    let drafted = match plan::parse_ideas(&run.text) {
        Ok(drafted) => drafted,
        Err(_) if !run.denied.is_empty() => {
            return Ok(PlanOutcome::PermissionNeeded { provider: request.provider, tools: run.denied });
        }
        Err(error) => return Err(error),
    };

    let created_at = now_ms();
    let ideas: Vec<Idea> = drafted
        .into_iter()
        .zip(request.slots.iter())
        .enumerate()
        .map(|(index, (idea, slot))| Idea {
            id: format!("idea-{created_at}-{index}"),
            short_notes: idea.short_notes,
            pain_addressed: idea.pain,
            target_keyword: idea.keyword,
            pattern: idea.pattern,
            tag: idea.tag,
            source: "Agent plan".into(),
            channel_id: Some(slot.channel_id.clone()),
            channel_name: Some(slot.channel_name.clone()),
            channel_platform: Some(slot.platform.clone()),
            topic_title: topic_title.clone(),
            topic_description: topic_description.clone(),
            offer_id: slot_offers.get(index).and_then(|&i| request.offer_ids.get(i)).copied(),
            offer_name: slot_offers.get(index).and_then(|&i| offer_names.get(i)).cloned().flatten(),
            suggested_draft: idea.draft,
            image_prompt: if request.with_images { idea.image_prompt } else { None },
            provider: Some(request.provider.clone()),
            skill_name: slot_skills.get(index).and_then(|&i| skill_names.get(i)).cloned(),
            ..Idea::manual(idea.title.trim().to_string(), created_at)
        })
        .collect();

    db::insert_ideas(&mut store::database(&app)?, &ideas)?;
    report(&app, "stage", format!("Saved {} ideas", ideas.len()));

    let ideas = match image_api {
        Some(api) => draw_cover_images(&app, &api, ideas).await,
        None => ideas,
    };
    Ok(PlanOutcome::Created { ideas })
}

/// Runs `prompt` through the provider's CLI in the app folder, reporting its
/// progress as `plan-progress` events. `cancel_plan` stops it.
async fn run_agent(app: &AppHandle, provider: &str, prompt: String, allowed_tools: Vec<String>) -> Result<cli::RunResult, String> {
    let workspace = store::workspace_dir(app)?;
    run_agent_in(app, provider, prompt, allowed_tools, workspace, PLAN_TIMEOUT, false).await
}

/// `run_agent` in a given folder; `edit_files` lets the agent change files there.
async fn run_agent_in(
    app: &AppHandle,
    provider: &str,
    prompt: String,
    allowed_tools: Vec<String>,
    workspace: std::path::PathBuf,
    timeout: Duration,
    edit_files: bool,
) -> Result<cli::RunResult, String> {
    let provider = provider.to_string();
    let progress_app = app.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let options = cli::RunOptions {
            cwd: &workspace,
            timeout,
            allowed_tools: &allowed_tools,
            cancel: Some(&CANCEL_PLAN),
            edit_files,
        };
        cli::prompt(&provider, &prompt, &options, &mut |progress| report_progress(&progress_app, progress))
    })
    .await
    .map_err(|e| e.to_string())?
}

/* Lead research: the AI agent fills gaps in the Queue */

pub(crate) const LEAD_RESEARCH_PROMPT_SETTING: &str = "lead_research_prompt";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ResearchPrompt {
    prompt: String,
    is_default: bool,
}

fn research_prompt(app: &AppHandle) -> Result<String, String> {
    let saved = db::get_setting(&store::database(app)?, LEAD_RESEARCH_PROMPT_SETTING)?;
    Ok(saved.filter(|prompt| !prompt.trim().is_empty()).unwrap_or_else(|| research::DEFAULT_PROMPT.to_string()))
}

#[tauri::command]
fn get_research_prompt(app: AppHandle) -> Result<ResearchPrompt, String> {
    let prompt = research_prompt(&app)?;
    Ok(ResearchPrompt { is_default: prompt.trim() == research::DEFAULT_PROMPT.trim(), prompt })
}

#[tauri::command]
fn save_research_prompt(app: AppHandle, prompt: String) -> Result<ResearchPrompt, String> {
    if prompt.trim().is_empty() {
        return Err("Write the instructions first, or reset to the built-in prompt.".into());
    }
    db::set_setting(&store::database(&app)?, LEAD_RESEARCH_PROMPT_SETTING, Some(prompt.trim()))?;
    prompts_changed(&app, Ok(()))?;
    get_research_prompt(app)
}

#[tauri::command]
fn reset_research_prompt(app: AppHandle) -> Result<ResearchPrompt, String> {
    db::set_setting(&store::database(&app)?, LEAD_RESEARCH_PROMPT_SETTING, None)?;
    prompts_changed(&app, Ok(()))?;
    get_research_prompt(app)
}

#[derive(Serialize)]
struct FieldCount {
    field: &'static str,
    count: usize,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ResearchPlan {
    total: usize,
    needing: usize,
    /// Leads with gaps that are skipped because they were researched before.
    already_researched: usize,
    fields: Vec<FieldCount>,
}

/// Shows research and signals that are not synced yet on the queue items.
fn overlay_pending(app: &AppHandle, items: &mut [Value]) -> Result<(), String> {
    let conn = store::database(app)?;
    research::overlay(items, &db::pending_lead_research(&conn)?);
    signals::overlay(items, &db::pending_lead_signals(&conn)?);
    Ok(())
}

/// The queue items as the main site lists them, with research and signals
/// that are not synced yet shown on top.
async fn queue_items(app: &AppHandle, config: &Config) -> Result<Vec<Value>, String> {
    let queue = api::get(&config.session.base_url, &config.token, "/api/app/queue").await?;
    let mut items = queue["items"].as_array().cloned().unwrap_or_default();
    overlay_pending(app, &mut items)?;
    Ok(items)
}

/// How many queue items have gaps the agent could fill, and how many of
/// those were already researched and are skipped.
#[tauri::command]
async fn research_plan(app: AppHandle, include_researched: bool, only: Option<Vec<research::Target>>) -> Result<ResearchPlan, String> {
    let items = queue_items(&app, &signed_in(&app)?).await?;
    let total = items.len();
    let only = only.unwrap_or_default();
    let with_gaps = research::pick_work(items.clone(), &only, true, None).len();
    let work = research::pick_work(items, &only, include_researched, None);
    let mut counts: Vec<FieldCount> = Vec::new();
    for (_, missing) in &work {
        for &field in missing {
            match counts.iter_mut().find(|known| known.field == field) {
                Some(known) => known.count += 1,
                None => counts.push(FieldCount { field, count: 1 }),
            }
        }
    }
    Ok(ResearchPlan { total, needing: work.len(), already_researched: with_gaps - work.len(), fields: counts })
}

/// How many items have research or signals waiting to be synced.
#[tauri::command]
fn pending_research_count(app: AppHandle) -> Result<usize, String> {
    let conn = store::database(&app)?;
    let mut keys: Vec<(String, i64)> = db::pending_lead_research(&conn)?.into_iter().map(|found| (found.kind, found.id)).collect();
    for found in db::pending_lead_signals(&conn)? {
        if !keys.contains(&(found.kind.clone(), found.id)) {
            keys.push((found.kind, found.id));
        }
    }
    Ok(keys.len())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SyncSummary {
    sent: usize,
    updated: usize,
    fields_filled: usize,
    /// Items whose signals were sent.
    signals_sent: usize,
}

fn sync_failed(what: &str, error: String) -> String {
    format!(
        "Couldn't sync the {what}. {error}\nIf it says 404 or 500, the website needs the latest update: deploy it and run `php artisan migrate`. Nothing was lost; sync again once it is fixed."
    )
}

/// How many items go to the main site in one request (its limit is 50).
const RESEARCH_PER_SYNC: usize = 25;

/// Sends the research and signals found so far to the main site. Research
/// fills only the fields that are still blank there; signals go on top of
/// the saved ones. Sent findings are forgotten locally; anything that fails
/// to send stays for the next try.
#[tauri::command]
async fn sync_lead_research(app: AppHandle) -> Result<SyncSummary, String> {
    let config = signed_in(&app)?;
    let (pending, pending_signals) = {
        let conn = store::database(&app)?;
        (db::pending_lead_research(&conn)?, db::pending_lead_signals(&conn)?)
    };
    if pending.is_empty() && pending_signals.is_empty() {
        return Err("There is no new research or signals to sync.".into());
    }

    let mut summary = SyncSummary { sent: 0, updated: 0, fields_filled: 0, signals_sent: 0 };
    // Research first: a website without the signals update still takes it.
    for chunk in pending.chunks(RESEARCH_PER_SYNC) {
        let items: Vec<Value> = chunk.iter().map(|found| found.payload.clone()).collect();
        let response = api::post(&config.session.base_url, &config.token, "/api/leads/research", &serde_json::json!({ "items": items }))
            .await
            .map_err(|error| sync_failed("research", error))?;
        db::clear_lead_research(&store::database(&app)?, chunk)?;
        summary.sent += chunk.len();
        for result in response["updated"].as_array().into_iter().flatten() {
            let count = result["fields"].as_array().map_or(0, Vec::len);
            if count > 0 {
                summary.updated += 1;
                summary.fields_filled += count;
            }
        }
    }
    for chunk in pending_signals.chunks(RESEARCH_PER_SYNC) {
        let items: Vec<Value> = chunk.iter().map(|found| found.payload.clone()).collect();
        let sent = api::post(&config.session.base_url, &config.token, "/api/leads/signals", &serde_json::json!({ "items": items })).await;
        if let Err(error) = sent {
            let error = sync_failed("signals", error);
            return Err(if summary.sent > 0 { format!("The research was sent ({} leads), but not the signals.\n{error}", summary.sent) } else { error });
        }
        db::clear_lead_signals(&store::database(&app)?, chunk)?;
        summary.signals_sent += chunk.len();
    }
    Ok(summary)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct EmailToolSummary {
    sent: u64,
    skipped: u64,
    /// Why sending stopped early, if it did; the leads before it were sent.
    error: Option<String>,
}

/// Queue items per request to the main site; it sends them on to the Email
/// Tool, which verifies emails while it answers.
const EMAIL_TOOL_PER_REQUEST: usize = 10;

/// Sends queue items (`{ type, id }`) to the Email Tool connected on the main
/// site, a few per request. The main site marks the ones the Email Tool took.
#[tauri::command]
async fn send_to_email_tool(app: AppHandle, items: Vec<Value>) -> Result<EmailToolSummary, String> {
    let config = signed_in(&app)?;
    if items.is_empty() {
        return Err("Select the leads to send first.".into());
    }

    let mut summary = EmailToolSummary { sent: 0, skipped: 0, error: None };
    for chunk in items.chunks(EMAIL_TOOL_PER_REQUEST) {
        let response = api::post_slow(
            &config.session.base_url,
            &config.token,
            "/api/leads/email-tool",
            &serde_json::json!({ "items": chunk }),
            300,
        )
        .await;
        let response = match response {
            Ok(response) => response,
            Err(error) if summary.sent == 0 && summary.skipped == 0 => {
                return Err(format!(
                    "{error}\nIf it says 404 or 500, the website needs the latest update: deploy it and run `php artisan migrate`."
                ))
            }
            Err(error) => {
                summary.error = Some(error);
                break;
            }
        };
        summary.sent += response["sent"].as_u64().unwrap_or(0);
        summary.skipped += response["skipped"].as_u64().unwrap_or(0);
        if let Some(error) = response["error"].as_str() {
            summary.error = Some(error.to_string());
            break;
        }
    }
    Ok(summary)
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct ResearchRequest {
    provider: String,
    /// The most leads to research in this run; none means all.
    #[serde(default)]
    limit: Option<usize>,
    /// Research leads that were researched before too.
    #[serde(default)]
    include_researched: bool,
    /// Research only these items.
    #[serde(default)]
    only: Vec<research::Target>,
}

#[derive(Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
enum ResearchOutcome {
    #[serde(rename_all = "camelCase")]
    Done {
        checked: usize,
        updated: usize,
        fields_filled: usize,
        failed: usize,
        cancelled: bool,
        /// Tools the agent was refused while it still answered.
        denied: Vec<String>,
        /// The leads whose answers may be incomplete because of that.
        retry: Vec<research::Target>,
    },
    /// The agent was refused tools (web search, page fetch) and found nothing.
    PermissionNeeded { provider: String, tools: Vec<String> },
}

/// Tools refused during a run, and the leads of the batches they were refused
/// in. A headless agent that is refused a tool often answers anyway with what
/// it could find, so its answer is kept but the user is told and can allow
/// the tools and check those leads again.
#[derive(Default)]
struct Refusals {
    tools: Vec<String>,
    retry: Vec<research::Target>,
}

impl Refusals {
    fn note<'a>(&mut self, denied: &[String], items: impl Iterator<Item = &'a Value>) {
        if denied.is_empty() {
            return;
        }
        for tool in denied {
            if !self.tools.contains(tool) {
                self.tools.push(tool.clone());
            }
        }
        for item in items {
            let (Some(kind), Some(id)) = (item["type"].as_str(), item["id"].as_i64()) else { continue };
            let target = research::Target { kind: kind.to_string(), id };
            if !self.retry.contains(&target) {
                self.retry.push(target);
            }
        }
    }
}

#[cfg(test)]
mod refusal_tests {
    use super::*;

    #[test]
    fn refused_tools_and_their_leads_are_noted_once() {
        let mut refusals = Refusals::default();
        let batch = [serde_json::json!({ "type": "lead", "id": 1 }), serde_json::json!({ "type": "prospect", "id": 2 })];
        refusals.note(&[], batch.iter());
        assert!(refusals.tools.is_empty() && refusals.retry.is_empty(), "a batch without refusals is not noted");

        refusals.note(&["WebFetch".into()], batch.iter());
        refusals.note(&["WebFetch".into(), "web_fetch".into()], batch[..1].iter());
        assert_eq!(refusals.tools, ["WebFetch", "web_fetch"]);
        assert_eq!(refusals.retry, [research::Target { kind: "lead".into(), id: 1 }, research::Target { kind: "prospect".into(), id: 2 }]);
    }
}

/// Researches every queue item that has gaps, a few at a time, and saves
/// what the agent finds on the main site after each batch. Only blank
/// fields are filled. Progress is emitted as `plan-progress`.
#[tauri::command]
async fn research_leads(app: AppHandle, request: ResearchRequest) -> Result<ResearchOutcome, String> {
    CANCEL_PLAN.store(false, Ordering::Relaxed);
    let config = signed_in(&app)?;
    let agent = cli::provider_name(&request.provider);

    report(&app, "stage", "Loading the queue");
    let items = queue_items(&app, &config).await?;
    let work = research::pick_work(items, &request.only, request.include_researched, request.limit.filter(|limit| *limit > 0));
    if work.is_empty() {
        return Err(if request.only.is_empty() {
            "Nothing to research: every lead either has all of its fields or was researched before.".into()
        } else {
            "This lead already has all of its fields.".to_string()
        });
    }
    report(&app, "stage", format!("Researching {} {}", work.len(), if work.len() == 1 { "lead" } else { "leads" }));

    let (instructions, allowed_tools) = {
        let conn = store::database(&app)?;
        (research_prompt(&app)?, db::allowed_tools(&conn, &request.provider)?)
    };
    if !allowed_tools.is_empty() {
        report(&app, "stage", format!("{agent} may use: {}", allowed_tools.join(", ")));
    }

    let batches: Vec<&[research::Work]> = work.chunks(research::BATCH_SIZE).collect();
    let (mut updated, mut fields_filled, mut failed, mut checked, mut cancelled) = (0, 0, 0, 0, false);
    let mut refusals = Refusals::default();

    for (number, batch) in batches.iter().enumerate() {
        if CANCEL_PLAN.load(Ordering::Relaxed) {
            cancelled = true;
            break;
        }
        report(&app, "stage", format!("Batch {} of {}: researching {} leads with {agent}", number + 1, batches.len(), batch.len()));

        let briefs: Vec<Value> = batch.iter().map(|(item, missing)| research::brief(item, missing)).collect();
        let prompt = research::build_prompt(&instructions, &briefs);
        let run = match run_agent(&app, &request.provider, prompt, allowed_tools.clone()).await {
            Ok(run) => run,
            Err(_) if CANCEL_PLAN.load(Ordering::Relaxed) => {
                cancelled = true;
                break;
            }
            Err(error) if checked == 0 => return Err(error),
            Err(error) => {
                report(&app, "log", format!("Batch {} failed: {error}", number + 1));
                failed += batch.len();
                continue;
            }
        };

        let parsed = research::parse_findings(&run.text);
        if parsed.is_err() && !run.denied.is_empty() && checked == 0 {
            return Ok(ResearchOutcome::PermissionNeeded { provider: request.provider, tools: run.denied });
        }
        refusals.note(&run.denied, batch.iter().map(|(item, _)| item));
        let findings = match parsed {
            Ok(findings) => findings,
            Err(error) => {
                report(&app, "log", format!("Batch {}: {error}", number + 1));
                failed += batch.len();
                continue;
            }
        };

        // Only answers for leads in this batch are kept; the agent can invent others.
        let body: Vec<Value> = findings
            .iter()
            .filter_map(|finding| {
                let (_, missing) = batch.iter().find(|(item, _)| item["id"].as_i64() == Some(finding.id) && item["type"] == finding.kind.as_str())?;
                Some(research::payload(finding, missing))
            })
            .collect();
        if body.is_empty() {
            failed += batch.len();
            continue;
        }

        // Findings are kept in the app until the Queue's Sync button sends them.
        {
            let conn = store::database(&app)?;
            let at = now_ms();
            for item in &body {
                db::save_lead_research(&conn, item["type"].as_str().unwrap_or_default(), item["id"].as_i64().unwrap_or_default(), item, at)?;
            }
        }
        checked += batch.len();
        for item in &body {
            // Everything but the type and id is a field the agent filled.
            let count = item.as_object().map_or(0, |fields| fields.len().saturating_sub(2));
            if count > 0 {
                updated += 1;
                fields_filled += count;
            }
        }
        report(&app, "stage", format!("Batch {} done: {updated} leads updated so far", number + 1));
    }

    Ok(ResearchOutcome::Done { checked, updated, fields_filled, failed, cancelled, denied: refusals.tools, retry: refusals.retry })
}

/* Signals: what a lead posts, hires for or looks for, on the sites picked in Settings */

const SIGNAL_SITES_SETTING: &str = "signal_sites";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SignalSites {
    sites: Vec<signals::Site>,
    is_default: bool,
}

fn signal_sites(app: &AppHandle) -> Result<Vec<signals::Site>, String> {
    let saved = db::get_setting(&store::database(app)?, SIGNAL_SITES_SETTING)?;
    Ok(saved.and_then(|raw| serde_json::from_str(&raw).ok()).unwrap_or_else(signals::default_sites))
}

#[tauri::command]
fn get_signal_sites(app: AppHandle) -> Result<SignalSites, String> {
    let sites = signal_sites(&app)?;
    Ok(SignalSites { is_default: sites == signals::default_sites(), sites })
}

#[tauri::command]
fn save_signal_sites(app: AppHandle, sites: Vec<signals::Site>) -> Result<SignalSites, String> {
    let sites = signals::clean_sites(sites)?;
    let raw = serde_json::to_string(&sites).map_err(|error| error.to_string())?;
    db::set_setting(&store::database(&app)?, SIGNAL_SITES_SETTING, Some(&raw))?;
    get_signal_sites(app)
}

#[tauri::command]
fn reset_signal_sites(app: AppHandle) -> Result<SignalSites, String> {
    db::set_setting(&store::database(&app)?, SIGNAL_SITES_SETTING, None)?;
    get_signal_sites(app)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SignalPlan {
    total: usize,
    needing: usize,
    /// Leads that are skipped because they were checked before.
    already_checked: usize,
    /// The names of the sites the agent searches.
    sites: Vec<String>,
}

/// How many queue items would be checked for signals, and on which sites.
#[tauri::command]
async fn signals_plan(app: AppHandle, include_checked: bool, only: Option<Vec<research::Target>>) -> Result<SignalPlan, String> {
    let items = queue_items(&app, &signed_in(&app)?).await?;
    let total = items.len();
    let only = only.unwrap_or_default();
    let all = signals::pick_work(items.clone(), &only, true, None).len();
    let needing = signals::pick_work(items, &only, include_checked, None).len();
    let sites = signal_sites(&app)?.into_iter().map(|site| site.name).collect();
    Ok(SignalPlan { total, needing, already_checked: all - needing, sites })
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct SignalRequest {
    provider: String,
    /// The most leads to check in this run; none means all.
    #[serde(default)]
    limit: Option<usize>,
    /// Check leads that were checked before too.
    #[serde(default)]
    include_checked: bool,
    /// Check only these items.
    #[serde(default)]
    only: Vec<research::Target>,
}

#[derive(Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
enum SignalOutcome {
    #[serde(rename_all = "camelCase")]
    Done {
        checked: usize,
        with_signals: usize,
        signals: usize,
        related: usize,
        failed: usize,
        cancelled: bool,
        /// Tools the agent was refused while it still answered.
        denied: Vec<String>,
        /// The leads whose signals may be incomplete because of that.
        retry: Vec<research::Target>,
    },
    /// The agent was refused tools (web search, page fetch) and found nothing.
    PermissionNeeded { provider: String, tools: Vec<String> },
}

/// Every offer on the main site, with the ICPs it is for.
async fn site_offers(config: &Config) -> Result<Vec<Value>, String> {
    let mut offers = Vec::new();
    for page in 1..=MAX_OFFER_PAGES {
        let query = [("page", page.to_string()), ("per_page", "50".to_string()), ("sort", "drafted".to_string())];
        let result = api::get_query(&config.session.base_url, &config.token, "/api/offers", &query).await?;
        offers.extend(result["offers"].as_array().cloned().unwrap_or_default());
        if result["meta"]["last_page"].as_u64().unwrap_or(1) <= page as u64 {
            break;
        }
    }
    Ok(offers)
}

/// Checks queue items for signals on the sites picked in Settings, a few at
/// a time, and keeps what the agent finds in the app until it is synced.
/// Progress is emitted as `plan-progress`.
#[tauri::command]
async fn find_signals(app: AppHandle, request: SignalRequest) -> Result<SignalOutcome, String> {
    CANCEL_PLAN.store(false, Ordering::Relaxed);
    let config = signed_in(&app)?;
    let base_url = &config.session.base_url;
    let agent = cli::provider_name(&request.provider);

    let sites = signal_sites(&app)?;
    if sites.is_empty() {
        return Err("Add at least one website in Settings > Signals first.".into());
    }

    report(&app, "stage", "Loading the queue, offers and ICPs");
    let items = queue_items(&app, &config).await?;
    let work = signals::pick_work(items, &request.only, request.include_checked, request.limit.filter(|limit| *limit > 0));
    if work.is_empty() {
        return Err("Nothing to check: every lead was checked for signals before.".into());
    }
    let offers = site_offers(&config).await?;
    let icps = api::get(base_url, &config.token, "/api/app/icps").await?["icps"].as_array().cloned().unwrap_or_default();
    let (offer_names, icp_names) = (signals::names(&offers), signals::names(&icps));
    let (offers, icps) = (signals::brief_offers(&offers), offers::brief_icps(&icps));
    report(
        &app,
        "stage",
        format!(
            "Checking {} {} on {} {} against {} offers and {} ICPs",
            work.len(),
            if work.len() == 1 { "lead" } else { "leads" },
            sites.len(),
            if sites.len() == 1 { "site" } else { "sites" },
            offer_names.len(),
            icp_names.len()
        ),
    );

    let allowed_tools = signals::run_tools(&request.provider, db::allowed_tools(&store::database(&app)?, &request.provider)?);
    if !allowed_tools.is_empty() {
        report(&app, "stage", format!("{agent} may use: {}", allowed_tools.join(", ")));
    }

    let batches: Vec<&[Value]> = work.chunks(signals::BATCH_SIZE).collect();
    let (mut checked, mut with_signals, mut found, mut related, mut failed, mut cancelled) = (0, 0, 0, 0, 0, false);
    let mut refusals = Refusals::default();

    for (number, batch) in batches.iter().enumerate() {
        if CANCEL_PLAN.load(Ordering::Relaxed) {
            cancelled = true;
            break;
        }
        report(&app, "stage", format!("Batch {} of {}: checking {} leads with {agent}", number + 1, batches.len(), batch.len()));

        let briefs: Vec<Value> = batch.iter().map(signals::brief).collect();
        let prompt = signals::build_prompt(&sites, &offers, &icps, &briefs);
        let run = match run_agent(&app, &request.provider, prompt, allowed_tools.clone()).await {
            Ok(run) => run,
            Err(_) if CANCEL_PLAN.load(Ordering::Relaxed) => {
                cancelled = true;
                break;
            }
            Err(error) if checked == 0 => return Err(error),
            Err(error) => {
                report(&app, "log", format!("Batch {} failed: {error}", number + 1));
                failed += batch.len();
                continue;
            }
        };

        let parsed = signals::parse_findings(&run.text);
        if parsed.is_err() && !run.denied.is_empty() && checked == 0 {
            return Ok(SignalOutcome::PermissionNeeded { provider: request.provider, tools: run.denied });
        }
        refusals.note(&run.denied, batch.iter());
        let findings = match parsed {
            Ok(findings) => findings,
            Err(error) => {
                report(&app, "log", format!("Batch {}: {error}", number + 1));
                failed += batch.len();
                continue;
            }
        };

        // Only answers for leads in this batch are kept; the agent can invent others.
        let body: Vec<Value> = findings
            .iter()
            .filter(|finding| batch.iter().any(|item| item["id"].as_i64() == Some(finding.id) && item["type"] == finding.kind.as_str()))
            .map(|finding| signals::payload(finding, &sites, &offer_names, &icp_names))
            .collect();
        if body.is_empty() {
            failed += batch.len();
            continue;
        }

        // Signals are kept in the app until the Queue's Sync button sends them.
        {
            let conn = store::database(&app)?;
            let at = now_ms();
            for item in &body {
                db::save_lead_signals(&conn, item["type"].as_str().unwrap_or_default(), item["id"].as_i64().unwrap_or_default(), item, at)?;
            }
        }
        checked += body.len();
        failed += batch.len() - body.len();
        for item in &body {
            let (count, relating) = signals::counts(item);
            if count > 0 {
                with_signals += 1;
            }
            found += count;
            related += relating;
        }
        report(&app, "stage", format!("Batch {} done: {found} signals found so far", number + 1));
    }

    Ok(SignalOutcome::Done { checked, with_signals, signals: found, related, failed, cancelled, denied: refusals.tools, retry: refusals.retry })
}

/* Offers drafted by the AI agent */

#[derive(Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
enum OfferOutcome {
    Created { offers: Vec<db::OfferDraft> },
    /// The agent was refused tools and returned no usable offers.
    PermissionNeeded { provider: String, tools: Vec<String> },
}

/// How many pages of the site's offers are read to tell the agent what exists.
const MAX_OFFER_PAGES: u32 = 5;

/// The names of the offers already on the main site.
async fn site_offer_names(config: &Config) -> Result<Vec<String>, String> {
    Ok(site_offers(config).await?.iter().filter_map(|offer| text(&offer["name"])).collect())
}

/// The `id`s of the items in `list`.
fn ids_of(list: &[Value]) -> Vec<i64> {
    list.iter().filter_map(|item| item["id"].as_i64()).collect()
}

#[tauri::command]
fn list_offer_drafts(app: AppHandle) -> Result<Vec<db::OfferDraft>, String> {
    db::pending_offer_drafts(&store::database(&app)?)
}

#[tauri::command]
fn update_offer_draft(app: AppHandle, mut draft: db::OfferDraftEdit) -> Result<db::OfferDraft, String> {
    draft.name = draft.name.trim().to_string();
    draft.promise = draft.promise.trim().to_string();
    if draft.name.is_empty() {
        return Err("The offer needs a name.".into());
    }
    if draft.promise.is_empty() {
        return Err("The offer needs a promise.".into());
    }
    draft.deliverables = draft.deliverables.iter().map(|item| item.trim().to_string()).filter(|item| !item.is_empty()).collect();
    db::update_offer_draft(&store::database(&app)?, &draft, now_ms())
}

#[tauri::command]
fn delete_offer_draft(app: AppHandle, id: String) -> Result<(), String> {
    db::delete_offer_draft(&store::database(&app)?, &id)
}

/// Asks the chosen AI CLI for new offers, based on the company overview,
/// the ICPs and the case studies on the main site, and keeps them as local
/// drafts until they are synced. Progress is emitted as `plan-progress`.
#[tauri::command]
async fn generate_offers(app: AppHandle, request: offers::OfferRequest) -> Result<OfferOutcome, String> {
    if request.count == 0 || request.count > offers::MAX_OFFERS {
        return Err(format!("Ask for 1 to {} offers.", offers::MAX_OFFERS));
    }
    CANCEL_PLAN.store(false, Ordering::Relaxed);
    let config = signed_in(&app)?;
    let base_url = &config.session.base_url;
    let agent = cli::provider_name(&request.provider);

    report(&app, "stage", format!("Loading the company overview, ICPs and case studies from {base_url}"));
    let company = api::get(base_url, &config.token, "/api/me").await?["company"].clone();
    if company.is_null() {
        return Err("The main site has no company profile yet. Finish onboarding there first.".into());
    }
    let icps = api::get(base_url, &config.token, "/api/app/icps").await?["icps"].as_array().cloned().unwrap_or_default();
    let proof = api::get(base_url, &config.token, "/api/app/proof").await?["proof"].as_array().cloned().unwrap_or_default();
    // Only the picked ICPs and case studies reach the agent; none picked means all.
    let icps = offers::only_ids(icps, &request.icp_ids);
    let proof = offers::only_ids(proof, &request.proof_ids);
    let skill = match request.skill_id.as_deref().filter(|id| !id.is_empty()) {
        Some(id) => Some(db::get_offer_skill(&store::database(&app)?, id)?),
        None => None,
    };
    let mut existing = site_offer_names(&config).await?;

    let (allowed_tools, drafted_names) = {
        let conn = store::database(&app)?;
        (db::allowed_tools(&conn, &request.provider)?, db::offer_draft_names(&conn)?)
    };
    for name in drafted_names {
        if !existing.iter().any(|known| known.eq_ignore_ascii_case(&name)) {
            existing.push(name);
        }
    }

    let prompt = offers::build_prompt(
        &company,
        &offers::brief_icps(&icps),
        &offers::brief_case_studies(&proof),
        &existing,
        request.count,
        request.focus(),
        skill.as_ref().map(|skill| (skill.name.as_str(), skill.content.as_str())),
    );
    report(
        &app,
        "stage",
        format!(
            "Built the brief: {} ICPs, {} case studies, {} existing offers ({} characters)",
            icps.len(),
            proof.len(),
            existing.len(),
            prompt.chars().count()
        ),
    );
    if !allowed_tools.is_empty() {
        report(&app, "stage", format!("{agent} may use: {}", allowed_tools.join(", ")));
    }

    report(&app, "stage", format!("Started {agent}. Waiting for it to draft {} offers…", request.count));
    let run = run_agent(&app, &request.provider, prompt, allowed_tools).await?;

    report(&app, "stage", format!("{agent} finished. Reading the offers"));
    let drafted = match offers::parse_offers(&run.text) {
        Ok(drafted) => drafted,
        Err(_) if !run.denied.is_empty() => {
            return Ok(OfferOutcome::PermissionNeeded { provider: request.provider, tools: run.denied });
        }
        Err(error) => return Err(error),
    };

    // Only ids the site sent may be linked; the agent can invent others.
    let (icp_ids, proof_ids) = (ids_of(&icps), ids_of(&proof));
    let created_at = now_ms();
    let drafts: Vec<db::OfferDraft> = drafted
        .into_iter()
        .take(request.count as usize)
        .enumerate()
        .map(|(index, offer)| db::OfferDraft {
            id: format!("offer-{created_at}-{index}"),
            name: offer.name.trim().to_string(),
            promise: offer.promise.trim().to_string(),
            description: offer.description.trim().to_string(),
            price_range: offer.price_range.trim().to_string(),
            timeline: offer.timeline.trim().to_string(),
            deliverables: offer.deliverables.iter().map(|item| item.trim().to_string()).filter(|item| !item.is_empty()).collect(),
            icp_ids: offer.icp_ids.into_iter().filter(|id| icp_ids.contains(id)).collect(),
            case_study_ids: offer.case_study_ids.into_iter().filter(|id| proof_ids.contains(id)).collect(),
            rationale: offer.rationale.trim().to_string(),
            provider: Some(request.provider.clone()),
            created_at,
            updated_at: created_at,
            synced_at: None,
            remote_id: None,
        })
        .collect();

    db::insert_offer_drafts(&mut store::database(&app)?, &drafts)?;
    report(&app, "stage", format!("Saved {} offers as drafts", drafts.len()));
    Ok(OfferOutcome::Created { offers: drafts })
}

/// How many offers go to the main site in one request (its limit is 50).
const OFFERS_PER_SYNC: usize = 25;

/// Puts every offer draft not synced yet on the main site. The app's id
/// travels with each one, so a sync that is cut short can safely run again.
/// Returns how many were synced.
#[tauri::command]
async fn sync_offer_drafts(app: AppHandle) -> Result<usize, String> {
    let config = signed_in(&app)?;
    let drafts = db::pending_offer_drafts(&store::database(&app)?)?;
    if drafts.is_empty() {
        return Err("There are no new offers to sync.".into());
    }
    let blank = |value: &str| (!value.trim().is_empty()).then(|| value.trim().to_string());

    let mut synced = 0;
    for chunk in drafts.chunks(OFFERS_PER_SYNC) {
        let body = serde_json::json!({
            "offers": chunk.iter().map(|draft| serde_json::json!({
                "external_id": draft.id,
                "name": draft.name,
                "promise": draft.promise,
                "description": blank(&draft.description),
                "price_range": blank(&draft.price_range),
                "timeline": blank(&draft.timeline),
                "deliverables": draft.deliverables,
                "icp_ids": draft.icp_ids,
                "case_study_ids": draft.case_study_ids,
            })).collect::<Vec<_>>(),
        });
        let response = api::post(&config.session.base_url, &config.token, "/api/offers/sync", &body)
            .await
            .map_err(|error| {
                if error.contains(" 404 ") || error.contains(" 405 ") {
                    "The main site can't take offers from the app yet. Update it to the latest version, then sync again.".to_string()
                } else {
                    error
                }
            })?;

        let conn = store::database(&app)?;
        let synced_at = now_ms();
        for item in response["offers"].as_array().into_iter().flatten() {
            if let Some(id) = item["external_id"].as_str() {
                db::mark_offer_synced(&conn, id, item["id"].as_i64(), synced_at)?;
                synced += 1;
            }
        }
    }
    Ok(synced)
}

/// The distinct skills a plan uses, and for each slot the index of its
/// skill: the one picked for the slot's channel, else the default skill.
fn plan_skills(conn: &rusqlite::Connection, request: &plan::PlanRequest) -> Result<(Vec<plan::PlanSkill>, Vec<usize>), String> {
    let default = db::default_skill(conn)?;
    let mut picked: Vec<db::Skill> = Vec::new();
    let mut slot_skills = Vec::with_capacity(request.slots.len());
    for slot in &request.slots {
        let skill = match request.channel_skills.get(&slot.channel_id) {
            // A skill deleted since the page loaded falls back to the default.
            Some(id) => db::get_skill(conn, id).unwrap_or_else(|_| default.clone()),
            None => default.clone(),
        };
        let index = match picked.iter().position(|known| known.id == skill.id) {
            Some(index) => index,
            None => {
                picked.push(skill);
                picked.len() - 1
            }
        };
        slot_skills.push(index);
    }
    let skills = picked.into_iter().map(|skill| plan::PlanSkill { name: skill.name, content: skill.content }).collect();
    Ok((skills, slot_skills))
}

/// Draws a cover image for every new idea that has a brief. A failed
/// image is reported and skipped; the idea keeps its brief.
async fn draw_cover_images(app: &AppHandle, api: &image::ImageApi, ideas: Vec<Idea>) -> Vec<Idea> {
    let total = ideas.iter().filter(|idea| idea.image_prompt.is_some()).count();
    let mut drawn = Vec::with_capacity(ideas.len());
    let mut done = 0;
    for idea in ideas {
        let Some(prompt) = idea.image_prompt.clone().filter(|prompt| !prompt.trim().is_empty()) else {
            drawn.push(idea);
            continue;
        };
        if CANCEL_PLAN.load(Ordering::Relaxed) {
            report(app, "denied", "Stopped before all images were drawn. Generate the rest from each idea's page.");
            drawn.push(idea);
            continue;
        }
        done += 1;
        report(app, "stage", format!("Drawing cover image {done} of {total}: \"{}\"", idea.title));
        let result = match image::generate(api, &prompt).await {
            Ok(picture) => attach_image(app, &idea.id, Some(&picture), None),
            Err(error) => Err(error),
        };
        match result {
            Ok(with_image) => drawn.push(with_image),
            Err(error) => {
                report(app, "denied", format!("No image for \"{}\": {error}", idea.title));
                drawn.push(idea);
            }
        }
    }
    drawn
}

#[tauri::command]
async fn fetch_post_analytics(
    app: AppHandle,
    post_id: String,
    channel_id: String,
    platform_post_id: Option<String>,
    post_url: Option<String>,
) -> Result<analytics::PostAnalytics, String> {
    analytics::fetch_post_analytics(app, post_id, channel_id, platform_post_id, post_url).await
}

#[tauri::command]
fn get_post_analytics(app: AppHandle, post_id: String) -> Result<Option<analytics::PostAnalytics>, String> {
    let conn = store::database(&app)?;
    db::get_post_analytics(&conn, &post_id)
}

#[tauri::command]
fn set_post_platform_id(app: AppHandle, post_id: String, platform_post_id: String, post_url: Option<String>) -> Result<(), String> {
    let conn = store::database(&app)?;
    db::set_post_platform_id(&conn, &post_id, &platform_post_id, post_url.as_deref())
}

#[tauri::command]
fn get_channel_tokens(app: AppHandle) -> Result<std::collections::HashMap<String, String>, String> {
    let conn = store::database(&app)?;
    let mut tokens = std::collections::HashMap::new();
    let mut stmt = conn
        .prepare("SELECT key, value FROM settings WHERE key LIKE 'channel_token:%'")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?)))
        .map_err(|e| e.to_string())?;
    for row in rows.flatten() {
        if let Some(channel_id) = row.0.strip_prefix("channel_token:") {
            tokens.insert(channel_id.to_string(), row.1);
        }
    }
    Ok(tokens)
}

#[tauri::command]
fn save_channel_token(app: AppHandle, channel_id: String, token: String) -> Result<(), String> {
    let conn = store::database(&app)?;
    let val = if token.trim().is_empty() { None } else { Some(token.trim()) };
    db::set_setting(&conn, &format!("channel_token:{channel_id}"), val)
}

/* Lead sites: a prototype of a better website for a lead, built in a chat with the AI agent */

/// The single site builder prompt of earlier versions; seeds the first site skill.
const SITE_PROMPT_SETTING: &str = "site_builder_prompt";
/// One chat turn may build a whole site, so it gets longer than a plan.
const SITE_TURN_TIMEOUT: Duration = Duration::from_secs(1200);

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SiteDetail {
    site: db::Site,
    messages: Vec<db::SiteMessage>,
    versions: Vec<sites::Version>,
    preview_url: Option<String>,
    folder: String,
    /// Versions made since the last push to GitHub.
    unpushed: usize,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SiteTurn {
    detail: SiteDetail,
    /// Tools the agent was refused; the user can allow them and send again.
    denied: Vec<String>,
}

fn site_folder(app: &AppHandle, site: &db::Site) -> Result<std::path::PathBuf, String> {
    Ok(store::sites_dir(app)?.join(&site.slug))
}

fn site_detail(app: &AppHandle, id: &str) -> Result<SiteDetail, String> {
    let conn = store::database(app)?;
    let site = db::get_site(&conn, id)?;
    let messages = db::site_messages(&conn, id)?;
    let folder = site_folder(app, &site)?;
    let versions = if folder.join(".git").exists() { sites::versions(&folder)? } else { Vec::new() };
    let unpushed = if site.github_repo.is_some() && !versions.is_empty() { sites::unpushed_count(&folder, site.pushed_commit.as_deref()) } else { 0 };
    Ok(SiteDetail { preview_url: sites::preview_url(id), folder: folder.display().to_string(), unpushed, site, messages, versions })
}

/// Gives the Sites page its first skill: the single site builder prompt of
/// earlier versions if one was saved, else the built-in skill.
fn seed_site_skills(app: &AppHandle) -> Result<(), String> {
    let conn = store::database(app)?;
    let saved = db::get_setting(&conn, SITE_PROMPT_SETTING)?.filter(|prompt| !prompt.trim().is_empty());
    db::seed_site_skills(&conn, saved.as_deref().unwrap_or(sites::DEFAULT_SKILL), now_ms())
}

/// The skill a turn runs with: the picked one, else the first saved one,
/// else the built-in skill (when the user deleted them all).
fn site_skill(conn: &rusqlite::Connection, skill_id: Option<&str>) -> Result<Option<db::Skill>, String> {
    if let Some(id) = skill_id.filter(|id| !id.is_empty()) {
        return db::get_site_skill(conn, id).map(Some);
    }
    Ok(db::list_site_skills(conn)?.into_iter().next())
}

#[tauri::command]
fn list_sites(app: AppHandle) -> Result<Vec<db::Site>, String> {
    db::list_sites(&store::database(&app)?)
}

#[tauri::command]
fn get_site(app: AppHandle, id: String) -> Result<SiteDetail, String> {
    site_detail(&app, &id)
}

/// Starts a site for the lead (or returns the one it already has): reads
/// its current website and sets up the Astro project.
#[tauri::command]
async fn create_site(app: AppHandle, lead: sites::LeadInfo) -> Result<db::Site, String> {
    if lead.key.trim().is_empty() || lead.name.trim().is_empty() {
        return Err("The lead has no name.".into());
    }
    if lead.website.trim().is_empty() {
        return Err("The lead has no website to start from.".into());
    }
    if let Some(site) = db::site_for_lead(&store::database(&app)?, &lead.key)? {
        return Ok(site);
    }

    let snapshot = sites::snapshot(&lead.website).await;
    let root = store::sites_dir(&app)?;
    let slug = sites::free_slug(&root, &lead.name);
    let dir = root.join(&slug);
    let (scaffold_lead, scaffold_dir) = (lead.clone(), dir.clone());
    let scaffolded = tauri::async_runtime::spawn_blocking(move || sites::scaffold(&scaffold_dir, &scaffold_lead, &snapshot))
        .await
        .map_err(|e| e.to_string())?;
    if let Err(error) = scaffolded {
        let _ = sites::remove_dir(&dir);
        return Err(error);
    }

    let now = now_ms();
    let site = db::Site {
        id: format!("site-{now}"),
        lead_key: lead.key.clone(),
        name: lead.name.trim().to_string(),
        website: lead.website.trim().to_string(),
        slug,
        lead: serde_json::to_string(&lead).map_err(|e| e.to_string())?,
        provider: None,
        status: "draft".into(),
        created_at: now,
        updated_at: now,
        github_repo: None,
        github_url: None,
        pushed_commit: None,
        pushed_at: None,
        vercel_project_id: None,
        vercel_project_name: None,
        vercel_url: None,
        skill_id: None,
    };
    if let Err(error) = db::insert_site(&store::database(&app)?, &site) {
        let _ = sites::remove_dir(&dir);
        return Err(error);
    }
    Ok(site)
}

#[tauri::command]
async fn delete_site(app: AppHandle, id: String) -> Result<(), String> {
    let site = db::get_site(&store::database(&app)?, &id)?;
    sites::stop_preview(&id);
    let dir = site_folder(&app, &site)?;
    tauri::async_runtime::spawn_blocking(move || sites::remove_dir(&dir)).await.map_err(|e| e.to_string())??;
    db::delete_site(&store::database(&app)?, &id)
}

/// One chat turn: the agent edits the project, its changes become a commit,
/// and both sides of the turn are saved. Progress comes as `plan-progress`
/// events; `cancel_plan` stops it.
#[tauri::command]
async fn send_site_message(
    app: AppHandle,
    id: String,
    provider: String,
    skill_id: Option<String>,
    message: String,
) -> Result<SiteTurn, String> {
    let message = message.trim().to_string();
    if message.is_empty() {
        return Err("Write what you want the agent to do.".into());
    }
    CANCEL_PLAN.store(false, Ordering::Relaxed);
    let (site, history, allowed_tools, skill) = {
        let conn = store::database(&app)?;
        let site = db::get_site(&conn, &id)?;
        let skill = site_skill(&conn, skill_id.as_deref())?;
        (site, db::site_messages(&conn, &id)?, db::allowed_tools(&conn, &provider)?, skill)
    };
    let folder = site_folder(&app, &site)?;
    if !folder.join(".git").exists() {
        return Err(format!("The project folder {} is missing. Delete this site and start it again from the lead.", folder.display()));
    }
    let mut lead: sites::LeadInfo = serde_json::from_str(&site.lead).unwrap_or_default();
    if lead.name.is_empty() {
        (lead.name, lead.website) = (site.name.clone(), site.website.clone());
    }
    let skill_text = skill.as_ref().map_or(sites::DEFAULT_SKILL, |skill| skill.content.as_str());
    let prompt = sites::build_prompt(skill_text, &lead, &history, &message);
    let agent = cli::provider_name(&provider);
    if let Some(skill) = &skill {
        report(&app, "stage", format!("Using the site skill \"{}\"", skill.name));
    }
    report(&app, "stage", format!("Started {agent} in {}", folder.display()));

    let run = run_agent_in(&app, &provider, prompt, allowed_tools, folder.clone(), SITE_TURN_TIMEOUT, true).await?;
    let commit_folder = folder.clone();
    let commit_message = message.clone();
    let commit = tauri::async_runtime::spawn_blocking(move || sites::commit(&commit_folder, &commit_message))
        .await
        .map_err(|e| e.to_string())??;

    // Refused before it changed anything: nothing to save, the user can allow and resend.
    if commit.is_none() && !run.denied.is_empty() {
        return Ok(SiteTurn { detail: site_detail(&app, &id)?, denied: run.denied });
    }
    report(&app, "stage", if commit.is_some() { format!("{agent} finished. Saved its changes as a new version") } else { format!("{agent} finished without changing files") });
    let now = now_ms();
    {
        let conn = store::database(&app)?;
        db::add_site_message(&conn, &id, "user", &message, None, None, now)?;
        let reply = if run.text.trim().is_empty() { "Done." } else { run.text.trim() };
        db::add_site_message(&conn, &id, "assistant", reply, Some(&provider), commit.as_deref(), now + 1)?;
        db::touch_site(&conn, &id, Some(&provider), skill.as_ref().map(|skill| skill.id.as_str()), now)?;
    }
    Ok(SiteTurn { detail: site_detail(&app, &id)?, denied: run.denied })
}

/// Starts (or finds) the site's `astro dev` server and returns its address.
/// Steps are reported as `site-preview` events.
#[tauri::command]
async fn start_site_preview(app: AppHandle, id: String) -> Result<String, String> {
    let site = db::get_site(&store::database(&app)?, &id)?;
    let folder = site_folder(&app, &site)?;
    let events = app.clone();
    tauri::async_runtime::spawn_blocking(move || {
        sites::start_preview(&id, &folder, &mut |stage| {
            let _ = events.emit("site-preview", stage.to_string());
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
fn stop_site_preview(id: String) {
    sites::stop_preview(&id);
}

#[tauri::command]
async fn restore_site_version(app: AppHandle, id: String, hash: String) -> Result<SiteDetail, String> {
    let site = db::get_site(&store::database(&app)?, &id)?;
    let folder = site_folder(&app, &site)?;
    tauri::async_runtime::spawn_blocking(move || sites::restore(&folder, &hash)).await.map_err(|e| e.to_string())??;
    db::touch_site(&store::database(&app)?, &id, None, None, now_ms())?;
    site_detail(&app, &id)
}

#[tauri::command]
fn open_site_folder(app: AppHandle, id: String) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let site = db::get_site(&store::database(&app)?, &id)?;
    let folder = site_folder(&app, &site)?;
    app.opener().open_path(folder.display().to_string(), None::<&str>).map_err(|e| e.to_string())
}

/// Whether gh is installed and signed in, for the publish panel.
#[tauri::command]
async fn github_status() -> Result<sites::GithubStatus, String> {
    tauri::async_runtime::spawn_blocking(sites::github_status).await.map_err(|e| e.to_string())
}

/// Builds the site to make sure it works, creates its GitHub repository on
/// the first publish (`repo_name`, private or public), and pushes. Steps
/// are reported as `site-publish` events.
#[tauri::command]
async fn publish_site(app: AppHandle, id: String, repo_name: Option<String>, private: bool) -> Result<SiteDetail, String> {
    let site = db::get_site(&store::database(&app)?, &id)?;
    let folder = site_folder(&app, &site)?;
    let stage = |message: &str| {
        let _ = app.emit("site-publish", message.to_string());
    };
    let repo_name = match &site.github_repo {
        Some(_) => None,
        None => Some(sites::valid_repo_name(repo_name.as_deref().unwrap_or(&format!("{}-site", site.slug)))?),
    };

    let (build_folder, events) = (folder.clone(), app.clone());
    tauri::async_runtime::spawn_blocking(move || {
        sites::build(&build_folder, &mut |message| {
            let _ = events.emit("site-publish", message.to_string());
        })?;
        // Anything the agent left uncommitted (say, after Stop) goes out too.
        sites::commit(&build_folder, "Prepare for publishing").map(|_| ())
    })
    .await
    .map_err(|e| e.to_string())??;

    match (&site.github_repo, &site.github_url, repo_name) {
        (None, _, Some(name)) => {
            stage(&format!("Creating the GitHub repository {name}…"));
            let (repo_folder, description) = (folder.clone(), format!("Website prototype for {}, made with Growth Engine", site.name));
            let (repo, url) = tauri::async_runtime::spawn_blocking(move || sites::create_repo(&repo_folder, &name, private, &description))
                .await
                .map_err(|e| e.to_string())??;
            db::set_site_repo(&store::database(&app)?, &id, &repo, &url)?;
        }
        // The project folder may have been copied without its remote.
        (Some(_), Some(url), _) => sites::set_remote(&folder, url)?,
        _ => {}
    }

    stage("Pushing to GitHub…");
    let push_folder = folder.clone();
    let commit = tauri::async_runtime::spawn_blocking(move || sites::push(&push_folder)).await.map_err(|e| e.to_string())??;
    db::set_site_pushed(&store::database(&app)?, &id, &commit, now_ms())?;
    site_detail(&app, &id)
}

/* Site skills: named instructions for the site builder, picked on the Sites page */

#[tauri::command]
fn list_site_skills(app: AppHandle) -> Result<Vec<db::Skill>, String> {
    db::list_site_skills(&store::database(&app)?)
}

#[tauri::command]
fn create_site_skill(app: AppHandle, name: String, content: String) -> Result<db::Skill, String> {
    let (name, content) = checked_skill(&name, &content)?;
    prompts_changed(&app, db::create_site_skill(&store::database(&app)?, &name, &content, now_ms()))
}

#[tauri::command]
fn update_site_skill(app: AppHandle, id: String, name: String, content: String) -> Result<db::Skill, String> {
    let (name, content) = checked_skill(&name, &content)?;
    prompts_changed(&app, db::update_site_skill(&store::database(&app)?, &id, &name, &content, now_ms()))
}

#[tauri::command]
fn delete_site_skill(app: AppHandle, id: String) -> Result<(), String> {
    prompts_changed(&app, db::delete_site_skill(&store::database(&app)?, &id))
}

/// The built-in site skill text, for starting a new site skill from a template.
#[tauri::command]
fn site_skill_template() -> String {
    sites::DEFAULT_SKILL.to_string()
}

/* Vercel: deploys a lead site's GitHub repository */

const VERCEL_SETTING: &str = "vercel";

fn vercel_connection(app: &AppHandle) -> Result<Option<vercel::Connection>, String> {
    let raw = db::get_setting(&store::database(app)?, VERCEL_SETTING)?;
    Ok(raw
        .and_then(|raw| serde_json::from_str::<vercel::Connection>(&raw).ok())
        .filter(|conn| !conn.token.trim().is_empty()))
}

/// What Settings shows about Vercel. The token never leaves the backend.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct VercelStatus {
    configured: bool,
    username: Option<String>,
    team_id: Option<String>,
    team_name: Option<String>,
    token_hint: Option<String>,
}

#[tauri::command]
fn get_vercel(app: AppHandle) -> Result<VercelStatus, String> {
    Ok(match vercel_connection(&app)? {
        Some(conn) => {
            let token: Vec<char> = conn.token.trim().chars().collect();
            let tail: String = token[token.len().saturating_sub(4)..].iter().collect();
            VercelStatus {
                configured: true,
                username: Some(conn.username),
                team_id: conn.team_id,
                team_name: conn.team_name,
                token_hint: Some(format!("••••{tail}")),
            }
        }
        None => VercelStatus { configured: false, username: None, team_id: None, team_name: None, token_hint: None },
    })
}

/// Checks a token (or the saved one, when `token` is blank) and lists the
/// teams it can deploy to.
#[tauri::command]
async fn check_vercel_token(app: AppHandle, token: Option<String>) -> Result<vercel::Account, String> {
    let token = match token.map(|token| token.trim().to_string()).filter(|token| !token.is_empty()) {
        Some(token) => token,
        None => vercel_connection(&app)?.map(|conn| conn.token).ok_or("Paste a Vercel token first.")?,
    };
    vercel::account(&token).await
}

/// Saves the token (a blank one keeps the saved token) and where to deploy:
/// the personal account, or a team.
#[tauri::command]
async fn save_vercel(app: AppHandle, token: Option<String>, team_id: Option<String>) -> Result<VercelStatus, String> {
    let token = match token.map(|token| token.trim().to_string()).filter(|token| !token.is_empty()) {
        Some(token) => token,
        None => vercel_connection(&app)?.map(|conn| conn.token).ok_or("Paste a Vercel token first.")?,
    };
    let account = vercel::account(&token).await?;
    let team_id = team_id.filter(|team| !team.is_empty());
    let team_name = match &team_id {
        Some(id) => Some(account.teams.iter().find(|team| &team.id == id).map(|team| team.name.clone()).unwrap_or_else(|| id.clone())),
        None => None,
    };
    let conn = vercel::Connection { token, team_id, team_name, username: account.username };
    let saved = serde_json::to_string(&conn).map_err(|e| e.to_string())?;
    db::set_setting(&store::database(&app)?, VERCEL_SETTING, Some(&saved))?;
    get_vercel(app)
}

#[tauri::command]
fn remove_vercel(app: AppHandle) -> Result<VercelStatus, String> {
    db::set_setting(&store::database(&app)?, VERCEL_SETTING, None)?;
    get_vercel(app)
}

/// Deploys the site's GitHub repository: links a Vercel project to it the
/// first time (after which Vercel redeploys on every push), then starts a
/// production deployment. Poll `site_deployment` for its progress.
#[tauri::command]
async fn deploy_site(app: AppHandle, id: String) -> Result<vercel::Deployment, String> {
    let conn = vercel_connection(&app)?.ok_or("Add a Vercel token in Settings > Vercel first.")?;
    let site = db::get_site(&store::database(&app)?, &id)?;
    let repo = match (&site.github_repo, &site.pushed_commit) {
        (Some(repo), Some(_)) => repo.clone(),
        _ => return Err("Publish the site to GitHub first: Vercel deploys from the repository.".into()),
    };
    let project = match (&site.vercel_project_id, &site.vercel_project_name) {
        (Some(id), Some(name)) => vercel::Project { id: id.clone(), name: name.clone() },
        _ => {
            let project = vercel::create_project(&conn, &vercel::project_name(&repo), &repo).await?;
            db::set_site_vercel(&store::database(&app)?, &id, &project.id, &project.name, None)?;
            project
        }
    };
    vercel::deploy(&conn, &project, &repo).await
}

/// The site's newest production deployment; remembers its live address
/// once it is ready.
#[tauri::command]
async fn site_deployment(app: AppHandle, id: String) -> Result<Option<vercel::Deployment>, String> {
    let site = db::get_site(&store::database(&app)?, &id)?;
    let (Some(project_id), Some(project_name)) = (site.vercel_project_id, site.vercel_project_name) else { return Ok(None) };
    let conn = vercel_connection(&app)?.ok_or("Add a Vercel token in Settings > Vercel first.")?;
    let deployment = vercel::latest_deployment(&conn, &project_id).await?;
    if let Some(url) = deployment.as_ref().and_then(|deployment| deployment.production_url.as_deref()) {
        db::set_site_vercel(&store::database(&app)?, &id, &project_id, &project_name, Some(url))?;
    }
    Ok(deployment)
}

/* Backups of the database, and the readable prompt copies */

#[tauri::command]
fn list_backups(app: AppHandle) -> Result<Vec<store::Backup>, String> {
    store::list_backups(&app)
}

#[tauri::command]
fn backup_now(app: AppHandle) -> Result<store::Backup, String> {
    store::backup_now(&app, now_ms())
}

/// Puts a backup back (the current database is backed up first). The app
/// should reload afterwards, since every page shows the restored data.
#[tauri::command]
fn restore_backup(app: AppHandle, file: String) -> Result<(), String> {
    store::restore_backup(&app, &file, now_ms())?;
    prompts_changed(&app, Ok(()))
}

#[tauri::command]
fn open_backups_folder(app: AppHandle) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let dir = store::backups_folder(&app)?;
    app.opener().open_path(dir.display().to_string(), None::<&str>).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_prompts_folder(app: AppHandle) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let dir = store::export_prompts(&app)?;
    app.opener().open_path(dir.display().to_string(), None::<&str>).map_err(|e| e.to_string())
}

/* Data folder: where the database and images live */

#[tauri::command]
fn get_data_location(app: AppHandle) -> Result<store::DataLocation, String> {
    store::data_location(&app)
}

/// Opens the system folder picker; `None` when the user cancels.
#[tauri::command]
async fn pick_data_folder(app: AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    let picked = app.dialog().file().set_title("Choose a folder for Growth Engine's data").blocking_pick_folder();
    match picked {
        Some(path) => path.into_path().map(|path| Some(path.display().to_string())).map_err(|e| e.to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
async fn change_data_location(app: AppHandle, path: String, mode: store::MoveMode) -> Result<store::DataLocation, String> {
    prompts_changed(&app, store::change_data_dir(&app, std::path::Path::new(path.trim()), mode))
}

#[tauri::command]
fn open_data_folder(app: AppHandle) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let dir = store::data_folder(&app)?;
    app.opener().open_path(dir.display().to_string(), None::<&str>).map_err(|e| e.to_string())
}

/* Lead export: the queue's selected rows, as CSV or Excel */

/// Today's UTC date as `YYYY-MM-DD`, from the system clock (no extra crates).
fn today_string() -> String {
    let secs = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    let days = (secs / 86_400) as i64;
    // Howard Hinnant's civil_from_days algorithm.
    let z = days + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = if m <= 2 { y + 1 } else { y };
    format!("{y:04}-{m:02}-{d:02}")
}

/// RFC 4180 field quoting, with a leading quote to defuse spreadsheet formulas.
fn csv_escape(cell: &str) -> String {
    // Phone numbers like "+880 1712-345678" are left alone: digits and punctuation can't run code.
    let phone_like = cell.chars().all(|c| c.is_ascii_digit() || matches!(c, '+' | '-' | ' ' | '(' | ')' | '.'));
    let guarded = if !phone_like && cell.starts_with(|c: char| matches!(c, '=' | '+' | '-' | '@' | '\t' | '\r')) {
        format!("'{cell}")
    } else {
        cell.to_string()
    };
    if guarded.contains(|c: char| matches!(c, '"' | ',' | '\n' | '\r')) {
        format!("\"{}\"", guarded.replace('"', "\"\""))
    } else {
        guarded
    }
}

fn write_csv(path: &Path, rows: &[Vec<String>]) -> Result<(), String> {
    let mut out = String::from('\u{FEFF}');
    for (row_index, row) in rows.iter().enumerate() {
        if row_index > 0 {
            out.push_str("\r\n");
        }
        for (col_index, cell) in row.iter().enumerate() {
            if col_index > 0 {
                out.push(',');
            }
            out.push_str(&csv_escape(cell));
        }
    }
    std::fs::write(path, out.as_bytes()).map_err(|e| e.to_string())
}

fn write_xlsx(path: &Path, rows: &[Vec<String>]) -> Result<(), String> {
    use rust_xlsxwriter::{Format, Workbook};
    let mut workbook = Workbook::new();
    let header_format = Format::new().set_bold();
    {
        let sheet = workbook.add_worksheet();
        if let Some(header) = rows.first() {
            for (col, cell) in header.iter().enumerate() {
                sheet
                    .write_string_with_format(0, col as u16, cell.as_str(), &header_format)
                    .map_err(|e| e.to_string())?;
            }
        }
        for (row_index, row) in rows.iter().enumerate().skip(1) {
            for (col, cell) in row.iter().enumerate() {
                sheet
                    .write_string(row_index as u32, col as u16, cell.as_str())
                    .map_err(|e| e.to_string())?;
            }
        }
        let _ = sheet.set_freeze_panes(1, 0);
        sheet.autofit();
    }
    workbook.save(path).map_err(|e| e.to_string())
}

/// Saves the selected leads with a native save dialog; `None` when cancelled.
#[tauri::command]
async fn export_leads(app: AppHandle, format: String, rows: Vec<Vec<String>>) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;

    let is_xlsx = format == "xlsx";
    let ext = if is_xlsx { "xlsx" } else { "csv" };
    let default_name = format!("leads-{}.{}", today_string(), ext);
    let filter = if is_xlsx { "Excel Workbook" } else { "CSV file" };

    let picked = app
        .dialog()
        .file()
        .set_title("Export leads")
        .set_file_name(default_name)
        .add_filter(filter, &[ext])
        .blocking_save_file();

    let Some(file_path) = picked else {
        return Ok(None);
    };
    let mut path = file_path.into_path().map_err(|e| e.to_string())?;
    if !path.extension().and_then(|e| e.to_str()).is_some_and(|e| e.eq_ignore_ascii_case(ext)) {
        path.set_extension(ext);
    }

    if is_xlsx {
        write_xlsx(&path, &rows)?;
    } else {
        write_csv(&path, &rows)?;
    }

    Ok(Some(path.display().to_string()))
}

#[cfg(test)]
mod export_tests {
    use super::csv_escape;

    #[test]
    fn csv_escape_quotes_and_guards() {
        assert_eq!(csv_escape("plain"), "plain");
        assert_eq!(csv_escape("a,b"), "\"a,b\"");
        assert_eq!(csv_escape("a\"b"), "\"a\"\"b\"");
        assert_eq!(csv_escape("a\nb"), "\"a\nb\"");
        assert_eq!(csv_escape("=1+1"), "'=1+1");
        assert_eq!(csv_escape("+x"), "'+x");
        assert_eq!(csv_escape("-x"), "'-x");
        assert_eq!(csv_escape("@x"), "'@x");
        assert_eq!(csv_escape("=A,B"), "\"'=A,B\"");
        assert_eq!(csv_escape("+880 1712-345678"), "+880 1712-345678");
        assert_eq!(csv_escape("+cmd|x"), "'+cmd|x");
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            if let Err(error) = store::import_legacy_ideas(app.handle()) {
                eprintln!("{error}");
            }
            if let Err(error) = store::seed_skills(app.handle(), now_ms()) {
                eprintln!("{error}");
            }
            if let Err(error) = seed_site_skills(app.handle()) {
                eprintln!("{error}");
            }
            // Readable copies of the prompts, and a daily backup while the app runs.
            if let Err(error) = store::export_prompts(app.handle()) {
                eprintln!("{error}");
            }
            let handle = app.handle().clone();
            std::thread::spawn(move || loop {
                if let Err(error) = store::auto_backup(&handle, now_ms()) {
                    eprintln!("{error}");
                }
                std::thread::sleep(Duration::from_secs(60 * 60));
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_session,
            login,
            logout,
            list_offers,
            site_page,
            offer_idea_counts,
            detect_clis,
            test_cli,
            list_permissions,
            grant_permissions,
            revoke_permission,
            list_skills,
            create_skill,
            update_skill,
            delete_skill,
            set_default_skill,
            skill_template,
            get_research_prompt,
            save_research_prompt,
            reset_research_prompt,
            research_plan,
            pending_research_count,
            sync_lead_research,
            send_to_email_tool,
            research_leads,
            get_signal_sites,
            save_signal_sites,
            reset_signal_sites,
            signals_plan,
            find_signals,
            list_offer_skills,
            create_offer_skill,
            update_offer_skill,
            delete_offer_skill,
            offer_skill_template,
            list_channel_skills,
            set_channel_skill,
            get_image_api,
            save_image_api,
            remove_image_api,
            test_image_api,
            idea_image,
            set_idea_image,
            remove_idea_image,
            generate_idea_image,
            channel_image,
            set_channel_image,
            pick_channel_video,
            remove_channel_image,
            set_designed_image,
            list_cover_templates,
            save_cover_template,
            delete_cover_template,
            list_custom_templates,
            pick_template_folder,
            read_template_file,
            add_custom_template,
            delete_custom_template,
            template_asset,
            add_template_asset,
            save_media,
            write_cover_texts,
            list_ideas,
            add_idea,
            delete_idea,
            update_idea,
            send_idea,
            list_channels,
            get_remote_idea,
            list_patterns,
            publish_idea,
            publish_ideas,
            cancel_plan,
            generate_plan,
            list_offer_drafts,
            update_offer_draft,
            delete_offer_draft,
            generate_offers,
            sync_offer_drafts,
            fetch_post_analytics,
            get_post_analytics,
            set_post_platform_id,
            get_channel_tokens,
            save_channel_token,
            get_data_location,
            list_backups,
            backup_now,
            restore_backup,
            open_backups_folder,
            open_prompts_folder,
            pick_data_folder,
            change_data_location,
            open_data_folder,
            export_leads,
            list_sites,
            get_site,
            create_site,
            delete_site,
            send_site_message,
            start_site_preview,
            stop_site_preview,
            restore_site_version,
            open_site_folder,
            github_status,
            publish_site,
            get_vercel,
            check_vercel_token,
            save_vercel,
            remove_vercel,
            deploy_site,
            site_deployment,
            list_site_skills,
            create_site_skill,
            update_site_skill,
            delete_site_skill,
            site_skill_template
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_app, event| {
            // Preview servers are child processes: stop them with the app.
            if let tauri::RunEvent::Exit = event {
                sites::stop_all();
            }
        });
}
