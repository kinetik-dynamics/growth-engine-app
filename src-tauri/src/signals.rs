//! Finds buying signals for queue items: what a lead posted, is hiring for,
//! is looking for or keeps talking about, on the websites picked in
//! Settings > Signals. Each signal is tagged with the offers and ICPs it
//! relates to, so the Queue shows which lead fits which offer and what kind
//! of email to send.
//!
//! The agent may only use the picked sites: the prompt says so, and any
//! signal whose link points elsewhere is dropped here.

use serde::{Deserialize, Serialize};
use serde_json::{json, Map, Value};

use crate::research::{is_blank, iso_utc, Target};

/// How many leads one agent run checks. Each one means several searches on
/// several sites, so batches stay small.
pub const BATCH_SIZE: usize = 3;
/// The most signals kept for one lead from one run.
pub const MAX_SIGNALS: usize = 10;
/// The most signals shown for one lead after merging with the saved ones.
const MAX_KEPT: usize = 30;
const MAX_OFFERS: usize = 40;

/// Claude Code's read-only web tools. Finding signals is nothing but web
/// search and page reads, and a headless run can't ask for them, so every
/// signal run allows them on top of what the user granted.
const CLAUDE_WEB_TOOLS: [&str; 2] = ["WebSearch", "WebFetch"];

/// The tools a signal run may use: what the user allowed for the agent,
/// plus the web tools it needs.
pub fn run_tools(provider: &str, mut allowed: Vec<String>) -> Vec<String> {
    if provider == "claude" {
        for tool in CLAUDE_WEB_TOOLS {
            if !allowed.iter().any(|known| known == tool) {
                allowed.push(tool.to_string());
            }
        }
    }
    allowed
}
const MAX_ABOUT_CHARS: usize = 500;

/// One website the agent may search for signals.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
#[serde(default)]
pub struct Site {
    pub name: String,
    /// A bare domain such as `linkedin.com`; subdomains count too.
    pub domain: String,
    /// What to look for there, e.g. "posts, comments, job openings".
    pub focus: String,
}

fn site(name: &str, domain: &str, focus: &str) -> Site {
    Site { name: name.into(), domain: domain.into(), focus: focus.into() }
}

/// The sites used until the user edits the list in Settings.
pub fn default_sites() -> Vec<Site> {
    vec![
        site("LinkedIn", "linkedin.com", "Posts, comments, articles and job openings by the person or their company"),
        site("X (Twitter)", "x.com", "Posts and replies about their work, problems and plans"),
        site("Facebook", "facebook.com", "Company page posts and announcements"),
        site("Reddit", "reddit.com", "Questions asking for tools, vendors or help; complaints about current tools"),
        site("Indeed", "indeed.com", "Open jobs: the roles they hire for show what they need"),
        site("Glassdoor", "glassdoor.com", "Open jobs and company updates"),
        site("Wellfound", "wellfound.com", "Startup job openings and company profile"),
        site("Upwork", "upwork.com", "Projects they posted for freelancers"),
        site("Crunchbase", "crunchbase.com", "Funding rounds, acquisitions and leadership changes"),
        site("Product Hunt", "producthunt.com", "Product launches"),
        site("Medium", "medium.com", "Articles they wrote about their work"),
        site("YouTube", "youtube.com", "Talks, interviews and company videos"),
    ]
}

/// `https://www.LinkedIn.com/in/x` to `linkedin.com`; `None` when there is no host.
pub fn normalize_domain(raw: &str) -> Option<String> {
    let text = raw.trim().to_lowercase();
    let text = text.split_once("://").map_or(text.as_str(), |(_, rest)| rest);
    let host = text.split(['/', '?', '#']).next().unwrap_or_default();
    let host = host.rsplit_once('@').map_or(host, |(_, host)| host);
    let host = host.split(':').next().unwrap_or_default();
    let host = host.strip_prefix("www.").unwrap_or(host).trim_matches('.');
    (host.contains('.') && !host.contains(char::is_whitespace)).then(|| host.to_string())
}

/// Trims the sites, checks each has a domain and drops repeats.
pub fn clean_sites(sites: Vec<Site>) -> Result<Vec<Site>, String> {
    let mut clean: Vec<Site> = Vec::new();
    for site in sites {
        let name = site.name.trim().to_string();
        if name.is_empty() && site.domain.trim().is_empty() {
            continue;
        }
        let Some(domain) = normalize_domain(&site.domain) else {
            return Err(format!("\"{}\" is not a website address. Write it like linkedin.com.", site.domain.trim()));
        };
        if clean.iter().any(|known| known.domain == domain) {
            continue;
        }
        clean.push(Site { name: if name.is_empty() { domain.clone() } else { name }, domain, focus: site.focus.trim().to_string() });
    }
    Ok(clean)
}

/// The site a link belongs to, if it is one of `sites`.
pub fn site_of<'a>(url: &str, sites: &'a [Site]) -> Option<&'a Site> {
    let host = normalize_domain(url)?;
    sites.iter().find(|site| host == site.domain || host.ends_with(&format!(".{}", site.domain)))
}

/// The items to check. Items picked by hand are always checked; otherwise
/// items checked before are skipped unless `include_checked`, and `limit`
/// caps how many are taken.
pub fn pick_work(items: Vec<Value>, only: &[Target], include_checked: bool, limit: Option<usize>) -> Vec<Value> {
    let mut work: Vec<Value> = items
        .into_iter()
        .filter(|item| {
            if !only.is_empty() {
                return only.iter().any(|target| item["id"].as_i64() == Some(target.id) && item["type"] == target.kind.as_str());
            }
            include_checked || is_blank(&item["signals_checked_at"])
        })
        .collect();
    if only.is_empty()
        && let Some(limit) = limit
    {
        work.truncate(limit);
    }
    work
}

/// What the prompt tells the agent about one item.
pub fn brief(item: &Value) -> Value {
    let mut known = Map::new();
    known.insert("type".into(), item["type"].clone());
    known.insert("id".into(), item["id"].clone());
    let name = if item["type"] == "lead" { &item["contact_name"] } else { &item["company_name"] };
    known.insert("name".into(), name.clone());
    for field in ["company_name", "contact_title", "headline", "website", "company_domain", "location", "category", "linkedin_url"] {
        if !is_blank(&item[field]) && !known.contains_key(field) {
            known.insert(field.into(), item[field].clone());
        }
    }
    if let Some(about) = item["about"].as_str().filter(|about| !about.trim().is_empty()) {
        known.insert("about".into(), json!(about.trim().chars().take(MAX_ABOUT_CHARS).collect::<String>()));
    }
    if let Some(icp) = item["icp"]["name"].as_str() {
        known.insert("icp".into(), json!(icp));
    }
    Value::Object(known)
}

/// The offers as the prompt shows them.
pub fn brief_offers(offers: &[Value]) -> Vec<Value> {
    offers
        .iter()
        .take(MAX_OFFERS)
        .map(|offer| {
            let mut picked = crate::offers::pick(offer, &["id", "name", "promise", "description"]);
            let icps: Vec<&str> = offer["icps"].as_array().into_iter().flatten().filter_map(|icp| icp["name"].as_str()).collect();
            if !icps.is_empty() {
                picked["for_icps"] = json!(icps);
            }
            picked
        })
        .collect()
}

const INSTRUCTIONS: &str = "You are a sales-signal researcher for a B2B studio. For each lead below, find recent public activity that shows \
what they care about right now: what they or their company posted, are hiring for, are looking for or keep talking about. \
We use it to see which of our offers fits each lead and what kind of email to send.";

pub fn build_prompt(sites: &[Site], offers: &[Value], icps: &[Value], batch: &[Value]) -> String {
    let site_lines: Vec<String> = sites
        .iter()
        .map(|site| if site.focus.is_empty() { format!("- {} ({})", site.name, site.domain) } else { format!("- {} ({}): {}", site.name, site.domain, site.focus) })
        .collect();
    format!(
        "{INSTRUCTIONS}\n\n\
         # Where to look\n\n\
         Search ONLY these websites. Put `site:<domain>` in every web search and only open pages on these domains. \
         Ignore results from any other website, including the lead's own site.\n\n{}\n\n\
         # What counts as a signal\n\n\
         - \"post\": something they or their company posted, shared or commented\n\
         - \"hiring\": a job opening or freelance project; the role shows what they need\n\
         - \"looking_for\": they asked for a recommendation, a vendor, a tool or help\n\
         - \"topic\": a subject they keep coming back to\n\
         - \"news\": funding, a launch, expansion, a new office, a leadership change\n\
         - \"other\": anything else worth knowing before writing to them\n\n\
         # Rules\n\n\
         1. Only report what you saw on a real page on one of the websites above, with its link. Never invent a post, a job, a quote or a date.\n\
         2. Make sure the page is about this lead or their company, not someone with a similar name.\n\
         3. Prefer the last 12 months. Give the date when the page shows one.\n\
         4. Keep what you find whether or not it relates to our offers. For each signal list the ids of the offers and ICPs it relates to; \
         leave the lists empty when it relates to none.\n\
         5. Up to {MAX_SIGNALS} signals per lead, the most useful first. No signals is a fine answer.\n\
         6. For each lead write a one or two sentence summary of what they are focused on, and an email angle: which of our offers to lead with \
         and the hook to open the email with, based on the signals. When nothing relates to our offers, say so.\n\n\
         # Our offers\n\n{}\n\n\
         # Our ICPs (ideal customer profiles)\n\n{}\n\n\
         # Leads to check\n\n{}\n\n\
         # Output\n\n\
         Reply with ONLY a JSON array, one object per lead above, in the same order. No markdown fences, no commentary. Each object has:\n\
         - \"type\" and \"id\": copied exactly from the lead\n\
         - \"summary\": text, or \"\"\n\
         - \"email_angle\": text, or \"\"\n\
         - \"signals\": an array of {{\"kind\", \"title\", \"summary\", \"url\", \"date\", \"offer_ids\", \"icp_ids\"}}, or []\n\
         \"kind\" is one of post, hiring, looking_for, topic, news, other. \"title\" is a short headline, \"summary\" one or two sentences, \
         \"url\" the page you saw it on, \"date\" as the page shows it or \"\". \"offer_ids\" and \"icp_ids\" are ids from the lists above.\n",
        site_lines.join("\n"),
        serde_json::to_string_pretty(offers).unwrap_or_default(),
        serde_json::to_string_pretty(icps).unwrap_or_default(),
        serde_json::to_string_pretty(batch).unwrap_or_default(),
    )
}

/// One signal as the AI reports it.
#[derive(Deserialize, Default, Debug)]
#[serde(default)]
pub struct FoundSignal {
    pub kind: String,
    pub title: String,
    pub summary: String,
    pub url: String,
    pub date: String,
    pub offer_ids: Vec<Value>,
    pub icp_ids: Vec<Value>,
}

/// One item as the AI reports it.
#[derive(Deserialize, Default, Debug)]
#[serde(default)]
pub struct Finding {
    #[serde(rename = "type")]
    pub kind: String,
    pub id: i64,
    pub summary: String,
    pub email_angle: String,
    pub signals: Vec<FoundSignal>,
}

pub fn parse_findings(output: &str) -> Result<Vec<Finding>, String> {
    crate::plan::parse_array(output, |finding: &Finding| finding.id > 0 && (finding.kind == "lead" || finding.kind == "prospect"), "signals")
}

const KINDS: [&str; 6] = ["post", "hiring", "looking_for", "topic", "news", "other"];

/// The `{id, name}` tags for the ids the AI gave that are in `known`.
fn tags(ids: &[Value], known: &[(i64, String)]) -> Vec<Value> {
    let mut tags: Vec<Value> = Vec::new();
    for id in ids.iter().filter_map(|id| id.as_i64().or_else(|| id.as_str().and_then(|text| text.trim().parse().ok()))) {
        if let Some((id, name)) = known.iter().find(|(known, _)| *known == id)
            && !tags.iter().any(|tag| tag["id"] == *id)
        {
            tags.push(json!({ "id": id, "name": name }));
        }
    }
    tags
}

/// The `(id, name)` pairs of a list of offers or ICPs.
pub fn names(list: &[Value]) -> Vec<(i64, String)> {
    list.iter().filter_map(|item| Some((item["id"].as_i64()?, item["name"].as_str()?.to_string()))).collect()
}

/// The body sent to the main site for one item. Signals without a title or
/// with a link outside the picked sites are dropped; offer and ICP ids
/// become `{id, name}` tags.
pub fn payload(finding: &Finding, sites: &[Site], offers: &[(i64, String)], icps: &[(i64, String)]) -> Value {
    let items: Vec<Value> = finding
        .signals
        .iter()
        .filter(|signal| !signal.title.trim().is_empty())
        .filter_map(|signal| {
            let site = site_of(&signal.url, sites)?;
            let kind = KINDS.iter().find(|kind| **kind == signal.kind.trim()).copied().unwrap_or("other");
            Some(json!({
                "kind": kind,
                "title": signal.title.trim(),
                "summary": signal.summary.trim(),
                "url": signal.url.trim(),
                "source": site.name,
                "date": signal.date.trim(),
                "offers": tags(&signal.offer_ids, offers),
                "icps": tags(&signal.icp_ids, icps),
            }))
        })
        .take(MAX_SIGNALS)
        .collect();
    json!({
        "type": finding.kind,
        "id": finding.id,
        "signals": {
            "summary": finding.summary.trim(),
            "email_angle": finding.email_angle.trim(),
            "items": items,
        },
    })
}

/// How many signals a payload holds, and how many relate to an offer or ICP.
pub fn counts(payload: &Value) -> (usize, usize) {
    let items = payload["signals"]["items"].as_array().map(Vec::as_slice).unwrap_or_default();
    let related = items.iter().filter(|item| !is_blank(&item["offers"]) || !is_blank(&item["icps"])).count();
    (items.len(), related)
}

/// The same link (or, without one, the same title) counts as one signal.
fn signal_key(signal: &Value) -> String {
    let url = signal["url"].as_str().unwrap_or_default().trim().trim_end_matches('/').to_lowercase();
    if url.is_empty() { signal["title"].as_str().unwrap_or_default().trim().to_lowercase() } else { url }
}

/// New signals on top of the saved ones, the way the main site merges them.
pub fn merge(saved: &Value, found: &Value) -> Value {
    let mut items: Vec<Value> = Vec::new();
    for signal in found["items"].as_array().into_iter().flatten().chain(saved["items"].as_array().into_iter().flatten()) {
        if items.len() < MAX_KEPT && !items.iter().any(|known| signal_key(known) == signal_key(signal)) {
            items.push(signal.clone());
        }
    }
    let text = |field: &str| if is_blank(&found[field]) { saved[field].clone() } else { found[field].clone() };
    json!({ "summary": text("summary"), "email_angle": text("email_angle"), "items": items })
}

/// Shows unsynced signals on the queue items they belong to.
pub fn overlay(items: &mut [Value], pending: &[crate::db::PendingResearch]) {
    for item in items {
        let Some(found) = pending.iter().find(|found| item["id"].as_i64() == Some(found.id) && item["type"] == found.kind.as_str()) else {
            continue;
        };
        item["signals"] = merge(&item["signals"], &found.payload["signals"]);
        item["signals_checked_at"] = json!(iso_utc(found.researched_at));
        item["unsynced"] = json!(true);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn domains_are_reduced_to_their_host() {
        assert_eq!(normalize_domain("https://www.LinkedIn.com/in/someone?x=1").as_deref(), Some("linkedin.com"));
        assert_eq!(normalize_domain("jobs.example.co.uk/").as_deref(), Some("jobs.example.co.uk"));
        assert_eq!(normalize_domain("localhost"), None);
        assert_eq!(normalize_domain("not a site"), None);
    }

    #[test]
    fn sites_are_cleaned_and_repeats_dropped() {
        let sites = clean_sites(vec![
            Site { name: " LinkedIn ".into(), domain: "https://www.linkedin.com/".into(), focus: " posts ".into() },
            Site { name: "Again".into(), domain: "linkedin.com".into(), focus: String::new() },
            Site { name: String::new(), domain: "reddit.com".into(), focus: String::new() },
            Site::default(),
        ])
        .unwrap();
        assert_eq!(sites, vec![
            Site { name: "LinkedIn".into(), domain: "linkedin.com".into(), focus: "posts".into() },
            Site { name: "reddit.com".into(), domain: "reddit.com".into(), focus: String::new() },
        ]);
        assert!(clean_sites(vec![Site { name: "Bad".into(), domain: "nope".into(), focus: String::new() }]).is_err());
        assert!(clean_sites(default_sites()).unwrap().len() == default_sites().len(), "the defaults are valid");
    }

    #[test]
    fn claude_always_gets_the_web_tools() {
        assert_eq!(run_tools("claude", vec!["WebSearch".into(), "Bash".into()]), ["WebSearch", "Bash", "WebFetch"]);
        assert_eq!(run_tools("opencode", vec![]), Vec::<String>::new(), "other agents name their tools differently");
    }

    #[test]
    fn links_must_be_on_a_picked_site() {
        let sites = vec![site("LinkedIn", "linkedin.com", "")];
        assert_eq!(site_of("https://uk.linkedin.com/jobs/1", &sites).map(|site| site.name.as_str()), Some("LinkedIn"));
        assert!(site_of("https://notlinkedin.com/x", &sites).is_none());
        assert!(site_of("", &sites).is_none());
    }

    #[test]
    fn work_skips_checked_items_unless_asked() {
        let items = vec![json!({ "type": "lead", "id": 1, "signals_checked_at": "2026-12-01T00:00:00Z" }), json!({ "type": "lead", "id": 2 }), json!({ "type": "prospect", "id": 3 })];
        let ids = |work: Vec<Value>| work.iter().map(|item| item["id"].as_i64().unwrap()).collect::<Vec<_>>();
        assert_eq!(ids(pick_work(items.clone(), &[], false, None)), [2, 3]);
        assert_eq!(ids(pick_work(items.clone(), &[], true, Some(2))), [1, 2]);
        let picked = [Target { kind: "lead".into(), id: 1 }];
        assert_eq!(ids(pick_work(items, &picked, false, Some(0))), [1]);
    }

    #[test]
    fn the_prompt_lists_the_sites_offers_icps_and_leads() {
        let sites = vec![site("Reddit", "reddit.com", "Questions")];
        let offers = brief_offers(&[json!({ "id": 4, "name": "Data pipelines", "promise": "", "icps": [{ "id": 1, "name": "Founders" }] })]);
        let lead = brief(&json!({ "type": "lead", "id": 9, "contact_name": "Jo", "company_name": "Acme", "about": "", "icp": { "name": "Founders" } }));
        let prompt = build_prompt(&sites, &offers, &[json!({ "id": 1, "name": "Founders" })], &[lead]);
        assert!(prompt.contains("- Reddit (reddit.com): Questions"));
        assert!(prompt.contains("\"for_icps\": [\n      \"Founders\""));
        assert!(!prompt.contains("\"promise\""), "blank fields are left out");
        assert!(prompt.contains("\"name\": \"Jo\"") && prompt.contains("\"icp\": \"Founders\""));
        assert!(prompt.contains("ONLY a JSON array"));
    }

    #[test]
    fn signals_off_the_picked_sites_are_dropped_and_ids_become_tags() {
        let output = r#"[{"type":"lead","id":5,"summary":" Hiring data people. ","email_angle":"Lead with pipelines","signals":[
            {"kind":"hiring","title":"Data engineer","url":"https://www.linkedin.com/jobs/1","offer_ids":[4,"4",99],"icp_ids":["1"]},
            {"kind":"weird","title":"A thread","url":"https://reddit.com/r/x/1"},
            {"kind":"post","title":"Elsewhere","url":"https://acme.test/blog"},
            {"kind":"post","title":" ","url":"https://linkedin.com/posts/2"}]}]"#;
        let findings = parse_findings(output).unwrap();
        let sites = vec![site("LinkedIn", "linkedin.com", ""), site("Reddit", "reddit.com", "")];
        let body = payload(&findings[0], &sites, &[(4, "Data pipelines".into())], &[(1, "Founders".into())]);
        let items = body["signals"]["items"].as_array().unwrap();
        assert_eq!(items.len(), 2);
        assert_eq!(items[0]["source"], "LinkedIn");
        assert_eq!(items[0]["offers"], json!([{ "id": 4, "name": "Data pipelines" }]));
        assert_eq!(items[0]["icps"], json!([{ "id": 1, "name": "Founders" }]));
        assert_eq!(items[1]["kind"], "other");
        assert_eq!(body["signals"]["summary"], "Hiring data people.");
        assert_eq!(counts(&body), (2, 1));
    }

    #[test]
    fn unsynced_signals_go_on_top_of_the_saved_ones() {
        let mut items = vec![json!({ "type": "lead", "id": 7, "signals": { "summary": "old", "email_angle": "old angle", "items": [{ "title": "Old", "url": "https://x.com/1" }] } })];
        let pending = [crate::db::PendingResearch {
            kind: "lead".into(),
            id: 7,
            payload: json!({ "type": "lead", "id": 7, "signals": { "summary": "new", "email_angle": "", "items": [{ "title": "New", "url": "https://x.com/2" }, { "title": "Old again", "url": "https://x.com/1/" }] } }),
            researched_at: 0,
        }];
        overlay(&mut items, &pending);
        let signals = &items[0]["signals"];
        assert_eq!((signals["summary"].as_str(), signals["email_angle"].as_str()), (Some("new"), Some("old angle")));
        let titles: Vec<&str> = signals["items"].as_array().unwrap().iter().map(|item| item["title"].as_str().unwrap()).collect();
        assert_eq!(titles, ["New", "Old again"]);
        assert_eq!(items[0]["unsynced"], true);
        assert_eq!(items[0]["signals_checked_at"], "1970-01-01T00:00:00Z");
    }
}
