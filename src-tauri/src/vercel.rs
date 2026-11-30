//! Vercel REST API: the account behind a token, projects linked to a lead
//! site's GitHub repository, and their deployments. Once a project is
//! linked, Vercel redeploys by itself on every push.

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::time::Duration;

const API: &str = "https://api.vercel.com";
/// Installs the Vercel GitHub App, or changes which repositories it can see.
pub const GITHUB_APP_URL: &str = "https://github.com/apps/vercel/installations/new";

/// The saved connection: the token and, when deploying to a team, its id.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Connection {
    pub token: String,
    #[serde(default)]
    pub team_id: Option<String>,
    #[serde(default)]
    pub team_name: Option<String>,
    #[serde(default)]
    pub username: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Team {
    pub id: String,
    pub name: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Account {
    pub username: String,
    pub teams: Vec<Team>,
}

pub struct Project {
    pub id: String,
    pub name: String,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Deployment {
    pub id: String,
    /// QUEUED, INITIALIZING, BUILDING, READY, ERROR or CANCELED.
    pub state: String,
    /// This deployment's own address.
    pub url: Option<String>,
    /// The project's production address, once the deployment is live.
    pub production_url: Option<String>,
    pub created_at: Option<u64>,
    /// The deployment's page on vercel.com, with its build logs.
    pub inspector_url: Option<String>,
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder().timeout(Duration::from_secs(30)).build().map_err(|e| e.to_string())
}

/// Vercel's error text, made actionable for the cases users hit.
fn describe_error(status: reqwest::StatusCode, body: &Value) -> String {
    let code = body["error"]["code"].as_str().unwrap_or_default();
    let message = body["error"]["message"].as_str().unwrap_or_default();
    let lower = format!("{code} {message}").to_lowercase();
    let invalid_token = body["error"]["invalidToken"].as_bool().unwrap_or(false);
    if status == reqwest::StatusCode::UNAUTHORIZED || invalid_token || (status == reqwest::StatusCode::FORBIDDEN && lower.contains("token")) {
        return "Vercel refused the token. Make a new one at vercel.com/account/tokens and save it in Settings > Vercel.".into();
    }
    // "The repository "x" couldn't be found…": the repository exists (the app
    // just pushed it), so Vercel's GitHub App can't see it.
    let repo_hidden = lower.contains("repository") && (lower.contains("couldn't be found") || lower.contains("not found") || lower.contains("access"));
    let app_missing = lower.contains("github") && (lower.contains("install") || lower.contains("integration") || lower.contains("access"));
    if repo_hidden || app_missing {
        return format!(
            "{} Vercel can't see this GitHub repository. Its GitHub App must be installed on the repository's account with access to it \
             (\"All repositories\", or add this one under \"Only select repositories\"): {GITHUB_APP_URL}. \
             The GitHub account must also be connected to the Vercel account or team you deploy to. Then try again.",
            if message.is_empty() { "Vercel:" } else { message }
        );
    }
    if message.is_empty() {
        format!("Vercel answered {status}.")
    } else {
        format!("Vercel: {message}")
    }
}

async fn call(token: &str, team_id: Option<&str>, method: reqwest::Method, path: &str, body: Option<Value>) -> Result<Value, String> {
    let mut request = client()?.request(method, format!("{API}{path}")).bearer_auth(token.trim());
    if let Some(team) = team_id.filter(|team| !team.is_empty()) {
        request = request.query(&[("teamId", team)]);
    }
    if let Some(body) = body {
        request = request.json(&body);
    }
    let response = request.send().await.map_err(|e| format!("Couldn't reach Vercel: {e}"))?;
    let status = response.status();
    let text = response.text().await.map_err(|e| format!("Couldn't read Vercel's answer: {e}"))?;
    let value: Value = serde_json::from_str(&text).unwrap_or(Value::Null);
    if !status.is_success() {
        return Err(describe_error(status, &value));
    }
    Ok(value)
}

/// Who the token belongs to and which teams it can deploy to.
pub async fn account(token: &str) -> Result<Account, String> {
    let user = call(token, None, reqwest::Method::GET, "/v2/user", None).await?;
    let username = user["user"]["username"].as_str().unwrap_or_default().to_string();
    // A token limited to one team may not list teams; that's fine.
    let teams = call(token, None, reqwest::Method::GET, "/v2/teams?limit=50", None)
        .await
        .map(|value| {
            value["teams"]
                .as_array()
                .into_iter()
                .flatten()
                .filter_map(|team| {
                    Some(Team { id: team["id"].as_str()?.to_string(), name: team["name"].as_str().or(team["slug"].as_str())?.to_string() })
                })
                .collect()
        })
        .unwrap_or_default();
    Ok(Account { username, teams })
}

/// A project name Vercel accepts: lowercase letters, digits, `.`, `_`, `-`,
/// at most 100 characters and no `---`.
pub fn project_name(repo: &str) -> String {
    let base = repo.rsplit('/').next().unwrap_or(repo).to_lowercase();
    let mut name: String = base.chars().map(|c| if c.is_ascii_alphanumeric() || "._-".contains(c) { c } else { '-' }).collect();
    while name.contains("---") {
        name = name.replace("---", "--");
    }
    let name: String = name.trim_matches(|c| c == '-' || c == '.' || c == '_').chars().take(100).collect();
    if name.is_empty() { "lead-site".into() } else { name }
}

/// Creates a project linked to the GitHub repository ("owner/name").
pub async fn create_project(conn: &Connection, name: &str, repo: &str) -> Result<Project, String> {
    let body = json!({ "name": name, "framework": "astro", "gitRepository": { "type": "github", "repo": repo } });
    let project = call(&conn.token, conn.team_id.as_deref(), reqwest::Method::POST, "/v11/projects", Some(body)).await?;
    Ok(Project {
        id: project["id"].as_str().ok_or("Vercel didn't return the new project's id.")?.to_string(),
        name: project["name"].as_str().unwrap_or(name).to_string(),
    })
}

/// Starts a production deployment of the repository's `main` branch.
pub async fn deploy(conn: &Connection, project: &Project, repo: &str) -> Result<Deployment, String> {
    let (org, name) = repo.split_once('/').ok_or("The GitHub repository should look like owner/name.")?;
    let body = json!({
        "name": project.name,
        "project": project.id,
        "target": "production",
        "gitSource": { "type": "github", "org": org, "repo": name, "ref": "main" },
    });
    let value = call(&conn.token, conn.team_id.as_deref(), reqwest::Method::POST, "/v13/deployments", Some(body)).await?;
    Ok(parse_deployment(&value))
}

pub async fn deployment(conn: &Connection, id: &str) -> Result<Deployment, String> {
    let value = call(&conn.token, conn.team_id.as_deref(), reqwest::Method::GET, &format!("/v13/deployments/{id}"), None).await?;
    Ok(parse_deployment(&value))
}

/// The newest production deployment of the project, if any.
pub async fn latest_deployment(conn: &Connection, project_id: &str) -> Result<Option<Deployment>, String> {
    let path = format!("/v6/deployments?projectId={project_id}&target=production&limit=1");
    let value = call(&conn.token, conn.team_id.as_deref(), reqwest::Method::GET, &path, None).await?;
    let Some(first) = value["deployments"].as_array().and_then(|list| list.first()) else { return Ok(None) };
    // The list leaves out the aliases; read the deployment itself for them.
    match first["uid"].as_str() {
        Some(id) => deployment(conn, id).await.map(Some),
        None => Ok(None),
    }
}

fn https(host: &str) -> String {
    if host.starts_with("http") { host.to_string() } else { format!("https://{host}") }
}

fn parse_deployment(value: &Value) -> Deployment {
    let state = value["readyState"].as_str().or(value["state"].as_str()).unwrap_or("QUEUED").to_string();
    // The shortest *.vercel.app alias is the project's own address.
    let mut aliases: Vec<&str> = value["alias"].as_array().into_iter().flatten().filter_map(Value::as_str).collect();
    aliases.sort_by_key(|alias| (!alias.ends_with(".vercel.app"), alias.len()));
    Deployment {
        id: value["id"].as_str().or(value["uid"].as_str()).unwrap_or_default().to_string(),
        url: value["url"].as_str().map(https),
        production_url: if state == "READY" { aliases.first().map(|alias| https(alias)) } else { None },
        created_at: value["createdAt"].as_u64().or(value["created"].as_u64()),
        inspector_url: value["inspectorUrl"].as_str().map(str::to_string),
        state,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Calls the real Vercel API with a made-up token.
    /// Run by hand: cargo test --lib live_vercel -- --ignored
    #[test]
    #[ignore]
    fn live_vercel_refuses_a_bad_token_clearly() {
        let error = tauri::async_runtime::block_on(account("not-a-real-token")).err().unwrap();
        assert!(error.contains("vercel.com/account/tokens"), "{error}");
    }

    #[test]
    fn project_names_follow_vercel_rules() {
        assert_eq!(project_name("polash/Acme_Plumbing.Site"), "acme_plumbing.site");
        assert_eq!(project_name("me/joe's  café"), "joe-s--caf");
        assert_eq!(project_name("me/a----b"), "a--b");
        assert_eq!(project_name("me/---"), "lead-site");
    }

    #[test]
    fn deployments_report_their_production_address_once_ready() {
        let building = parse_deployment(&json!({ "id": "dpl_1", "readyState": "BUILDING", "url": "acme-abc.vercel.app", "alias": [] }));
        assert_eq!(building.state, "BUILDING");
        assert_eq!(building.url.as_deref(), Some("https://acme-abc.vercel.app"));
        assert_eq!(building.production_url, None);

        let ready = parse_deployment(&json!({
            "id": "dpl_1",
            "readyState": "READY",
            "url": "acme-abc.vercel.app",
            "alias": ["acme-site-git-main-me.vercel.app", "acme-site.vercel.app", "www.acme.test"],
            "createdAt": 5
        }));
        assert_eq!(ready.production_url.as_deref(), Some("https://acme-site.vercel.app"));
        assert_eq!(ready.created_at, Some(5));
    }

    #[test]
    fn errors_point_at_the_fix() {
        let unauthorized = describe_error(reqwest::StatusCode::UNAUTHORIZED, &json!({ "error": { "message": "Not authorized" } }));
        assert!(unauthorized.contains("vercel.com/account/tokens"));
        // What Vercel really sends for a bad token.
        let invalid = describe_error(reqwest::StatusCode::FORBIDDEN, &json!({ "error": { "code": "forbidden", "message": "Not authorized", "invalidToken": true } }));
        assert!(invalid.contains("vercel.com/account/tokens"));
        let github = describe_error(
            reqwest::StatusCode::BAD_REQUEST,
            &json!({ "error": { "code": "bad_request", "message": "To link a GitHub repository, you need to install the GitHub integration first." } }),
        );
        assert!(github.contains(GITHUB_APP_URL));
        // The error a user saw for a private repository made a minute earlier.
        let hidden = describe_error(
            reqwest::StatusCode::BAD_REQUEST,
            &json!({ "error": { "code": "bad_request", "message": "The repository \"european-startup-embassy-site\" couldn't be found. Make sure there are no typos and that you have access to it." } }),
        );
        assert!(hidden.contains(GITHUB_APP_URL), "{hidden}");
        let other = describe_error(reqwest::StatusCode::CONFLICT, &json!({ "error": { "message": "Project already exists." } }));
        assert_eq!(other, "Vercel: Project already exists.");
    }
}
