//! Files the app keeps on disk. The data folder holds the SQLite database
//! (ideas, skills, prompts and every other setting), the ideas' cover
//! images and the lead sites' project folders; it is the OS app-data folder unless the user moved it (say, to
//! drive D:) from Settings. config.json (server URL + token) always stays in
//! the app-data folder, so the app still opens when a moved folder's drive
//! is unplugged. skill.md held the single
//! idea skill of earlier versions; it seeds the first skill.

use crate::{db, image, sites};
use rusqlite::Connection;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

pub const DEFAULT_SKILL: &str = include_str!("../default-skill.md");
pub const DEFAULT_OFFER_SKILL: &str = include_str!("../default-offer-skill.md");

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    pub base_url: String,
    pub user_name: String,
    pub user_email: String,
    pub company_name: Option<String>,
    pub website_url: Option<String>,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct Config {
    pub token: String,
    pub session: Session,
}

const DB_FILE: &str = "growth-engine.db";
const CONFIG_FILE: &str = "config.json";
const IMAGES_DIR: &str = "images";
/// Pictures the user added for cover templates: backgrounds and logos.
const TEMPLATE_ASSETS_DIR: &str = "template-assets";
const SITES_DIR: &str = "sites";
/// Lives in the OS app-data folder and points at the folder the user moved
/// the data to (say, on drive D:), so the data survives a reinstall of
/// Windows. Without it the data stays in the app-data folder.
const LOCATION_FILE: &str = "data-location.json";

/// The OS app-data folder (on Windows `%APPDATA%\<identifier>`).
fn default_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Couldn't locate the app data folder: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Couldn't create {}: {e}", dir.display()))?;
    Ok(dir)
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct LocationFile {
    data_dir: PathBuf,
}

/// The folder the user picked, if they moved the data.
fn custom_dir(app: &AppHandle) -> Result<Option<PathBuf>, String> {
    let path = default_dir(app)?.join(LOCATION_FILE);
    if !path.exists() {
        return Ok(None);
    }
    let raw = fs::read_to_string(&path).map_err(|e| format!("Couldn't read {LOCATION_FILE}: {e}"))?;
    let location: LocationFile = serde_json::from_str(&raw)
        .map_err(|e| format!("{LOCATION_FILE} is corrupted ({e}). Fix or delete {}.", path.display()))?;
    Ok(Some(location.data_dir))
}

/// Where the database and images live.
fn data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    match custom_dir(app)? {
        // Never recreate a missing custom folder: that would quietly start an
        // empty database while the real one sits on an unplugged drive.
        Some(dir) if dir.is_dir() => Ok(dir),
        Some(dir) => Err(format!(
            "The data folder {} can't be found. Connect the drive it is on, or pick the folder again in Settings → Data folder.",
            dir.display()
        )),
        None => default_dir(app),
    }
}

/// An empty folder the AI CLIs run in, so they don't pick up any project's
/// instructions or files. Scratch space, so it stays in the app-data folder.
pub fn workspace_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = default_dir(app)?.join("workspace");
    fs::create_dir_all(&dir).map_err(|e| format!("Couldn't create {}: {e}", dir.display()))?;
    Ok(dir)
}

pub fn database(app: &AppHandle) -> Result<Connection, String> {
    db::open(&data_dir(app)?.join(DB_FILE))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DataLocation {
    /// The folder in use (or the missing one the app points at).
    pub path: String,
    pub default_path: String,
    pub is_default: bool,
    /// False when the folder is gone, say on a drive that isn't connected.
    pub reachable: bool,
}

pub fn data_location(app: &AppHandle) -> Result<DataLocation, String> {
    let default = default_dir(app)?;
    let custom = custom_dir(app)?;
    let path = custom.clone().unwrap_or_else(|| default.clone());
    Ok(DataLocation {
        reachable: path.is_dir(),
        path: path.display().to_string(),
        default_path: default.display().to_string(),
        is_default: custom.is_none(),
    })
}

pub fn data_folder(app: &AppHandle) -> Result<PathBuf, String> {
    data_dir(app)
}

/// What to do with the folder the user picked.
#[derive(Clone, Copy, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum MoveMode {
    /// Copy the current data there; refused when it already holds a database.
    Copy,
    /// Copy the current data there, overwriting the database it holds.
    Replace,
    /// Switch to the database already in that folder, copying nothing.
    UseExisting,
}

/// Returned (as the error text) when `Copy` finds a database in the target,
/// so the app can ask whether to use it or replace it.
pub const TARGET_HAS_DATABASE: &str = "TARGET_HAS_DATABASE";

/// Points the app at `target`, copying the data there first unless
/// `UseExisting`. The old folder is left as it was, as a backup.
pub fn change_data_dir(app: &AppHandle, target: &Path, mode: MoveMode) -> Result<DataLocation, String> {
    if !target.is_absolute() {
        return Err("Pick a full folder path, like D:\\Growth Engine.".to_string());
    }
    let default = default_dir(app)?;
    if mode != MoveMode::UseExisting {
        let current = data_dir(app)?;
        if same_folder(&current, target) {
            return data_location(app);
        }
        copy_data(&current, target, mode)?;
    } else {
        let db_path = target.join(DB_FILE);
        if !db_path.is_file() {
            return Err(format!("{} has no {DB_FILE} to use.", target.display()));
        }
        db::open(&db_path)?;
    }

    let location_path = default.join(LOCATION_FILE);
    if same_folder(&default, target) {
        if location_path.exists() {
            fs::remove_file(&location_path).map_err(|e| format!("Couldn't update {LOCATION_FILE}: {e}"))?;
        }
    } else {
        let raw = serde_json::to_string_pretty(&LocationFile { data_dir: target.to_path_buf() })
            .map_err(|e| e.to_string())?;
        let tmp = default.join(format!("{LOCATION_FILE}.tmp"));
        fs::write(&tmp, raw).map_err(|e| format!("Couldn't save the new data folder: {e}"))?;
        fs::rename(&tmp, &location_path).map_err(|e| format!("Couldn't save the new data folder: {e}"))?;
    }
    data_location(app)
}

fn same_folder(a: &Path, b: &Path) -> bool {
    match (fs::canonicalize(a), fs::canonicalize(b)) {
        (Ok(a), Ok(b)) => a == b,
        _ => a == b,
    }
}

/// Copies the database (as a consistent snapshot), the images and the lead
/// sites from `from` into `to`, then checks the copied database opens.
fn copy_data(from: &Path, to: &Path, mode: MoveMode) -> Result<(), String> {
    fs::create_dir_all(to).map_err(|e| format!("Couldn't create {}: {e}", to.display()))?;
    let target_db = to.join(DB_FILE);
    if target_db.exists() {
        if mode != MoveMode::Replace {
            return Err(TARGET_HAS_DATABASE.to_string());
        }
        for suffix in ["", "-wal", "-shm", "-journal"] {
            let file = to.join(format!("{DB_FILE}{suffix}"));
            if file.exists() {
                fs::remove_file(&file).map_err(|e| format!("Couldn't replace {}: {e}", file.display()))?;
            }
        }
    }

    // VACUUM INTO writes a complete, consistent copy even while the app has
    // the database open, unlike copying the file.
    let source = db::open(&from.join(DB_FILE))?;
    let target_str = target_db.to_str().ok_or("The folder path has characters the database can't use.")?;
    source
        .execute("VACUUM INTO ?1", [target_str])
        .map_err(|e| format!("Couldn't copy the database to {}: {e}", to.display()))?;
    drop(source);
    let check: String = db::open(&target_db)?
        .query_row("PRAGMA integrity_check", [], |row| row.get(0))
        .map_err(|e| format!("Couldn't check the copied database: {e}"))?;
    if check != "ok" {
        let _ = fs::remove_file(&target_db);
        return Err(format!("The copied database failed its check ({check}). Nothing was changed."));
    }

    let images = from.join(IMAGES_DIR);
    if images.is_dir() {
        let target_images = to.join(IMAGES_DIR);
        fs::create_dir_all(&target_images).map_err(|e| format!("Couldn't create {}: {e}", target_images.display()))?;
        let entries = fs::read_dir(&images).map_err(|e| format!("Couldn't read the images folder: {e}"))?;
        for entry in entries.flatten() {
            if entry.path().is_file() {
                fs::copy(entry.path(), target_images.join(entry.file_name()))
                    .map_err(|e| format!("Couldn't copy the image {}: {e}", entry.file_name().to_string_lossy()))?;
            }
        }
    }

    // Lead sites (without their installed packages; the preview reinstalls),
    // the database backups, the prompt copies and the template pictures.
    for folder in [SITES_DIR, BACKUPS_DIR, PROMPTS_DIR, TEMPLATE_ASSETS_DIR] {
        let source = from.join(folder);
        if source.is_dir() {
            let target = to.join(folder);
            // Replacing: what is there belongs to the database being replaced.
            sites::remove_dir(&target)?;
            sites::copy_tree(&source, &target)?;
        }
    }
    Ok(())
}

/// Where the lead sites live: one project folder per site.
pub fn sites_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = data_dir(app)?.join(SITES_DIR);
    fs::create_dir_all(&dir).map_err(|e| format!("Couldn't create {}: {e}", dir.display()))?;
    Ok(dir)
}

/* Backups: copies of the database, so a deleted prompt or a damaged file
   can be brought back. Kept in <data folder>/backups. */

const BACKUPS_DIR: &str = "backups";
/// The newest backups kept; older ones are deleted.
const KEEP_BACKUPS: usize = 30;
/// An automatic backup is made when the newest one is older than this.
pub const AUTO_BACKUP_EVERY_MS: u64 = 24 * 60 * 60 * 1000;

#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Backup {
    pub file: String,
    /// Unix milliseconds, from the file name.
    pub created_at: u64,
    pub size: u64,
}

fn backups_dir_in(dir: &Path) -> Result<PathBuf, String> {
    let backups = dir.join(BACKUPS_DIR);
    fs::create_dir_all(&backups).map_err(|e| format!("Couldn't create {}: {e}", backups.display()))?;
    Ok(backups)
}

pub fn backups_folder(app: &AppHandle) -> Result<PathBuf, String> {
    backups_dir_in(&data_dir(app)?)
}

/// Backups in `dir`, newest first.
fn list_backups_in(dir: &Path) -> Result<Vec<Backup>, String> {
    let backups = backups_dir_in(dir)?;
    let mut list: Vec<Backup> = fs::read_dir(&backups)
        .map_err(|e| format!("Couldn't read {}: {e}", backups.display()))?
        .flatten()
        .filter_map(|entry| {
            let file = entry.file_name().to_string_lossy().into_owned();
            let stamp = file.strip_prefix("growth-engine-")?.strip_suffix(".db")?.parse::<u64>().ok()?;
            Some(Backup { size: entry.metadata().map(|meta| meta.len()).unwrap_or(0), created_at: stamp, file })
        })
        .collect();
    list.sort_by_key(|backup| std::cmp::Reverse(backup.created_at));
    Ok(list)
}

pub fn list_backups(app: &AppHandle) -> Result<Vec<Backup>, String> {
    list_backups_in(&data_dir(app)?)
}

/// Writes a consistent copy of the database into the backups folder and
/// prunes the oldest beyond `KEEP_BACKUPS`.
fn backup_in(dir: &Path, now: u64) -> Result<Backup, String> {
    let backups = backups_dir_in(dir)?;
    let file = format!("growth-engine-{now}.db");
    let target = backups.join(&file);
    let target_str = target.to_str().ok_or("The folder path has characters the database can't use.")?;
    db::open(&dir.join(DB_FILE))?
        .execute("VACUUM INTO ?1", [target_str])
        .map_err(|e| format!("Couldn't back up the database: {e}"))?;
    for old in list_backups_in(dir)?.into_iter().skip(KEEP_BACKUPS) {
        let _ = fs::remove_file(backups.join(old.file));
    }
    Ok(Backup { size: fs::metadata(&target).map(|meta| meta.len()).unwrap_or(0), created_at: now, file })
}

pub fn backup_now(app: &AppHandle, now: u64) -> Result<Backup, String> {
    backup_in(&data_dir(app)?, now)
}

/// Backs up when the newest backup is a day old (or there is none).
pub fn auto_backup(app: &AppHandle, now: u64) -> Result<Option<Backup>, String> {
    let dir = data_dir(app)?;
    let due = list_backups_in(&dir)?.first().is_none_or(|newest| now.saturating_sub(newest.created_at) >= AUTO_BACKUP_EVERY_MS);
    if due { backup_in(&dir, now).map(Some) } else { Ok(None) }
}

/// Puts a backup back as the database. The current database is backed up
/// first, so a restore can itself be undone.
fn restore_in(dir: &Path, file: &str, now: u64) -> Result<(), String> {
    if file.contains(['/', '\\']) || !file.starts_with("growth-engine-") || !file.ends_with(".db") {
        return Err("That backup name isn't valid.".into());
    }
    let source = backups_dir_in(dir)?.join(file);
    if !source.is_file() {
        return Err("That backup no longer exists.".into());
    }
    let check: String = db::open(&source)?
        .query_row("PRAGMA integrity_check", [], |row| row.get(0))
        .map_err(|e| format!("Couldn't check the backup: {e}"))?;
    if check != "ok" {
        return Err(format!("The backup is damaged ({check}), so it wasn't restored."));
    }
    backup_in(dir, now)?;
    let staged = dir.join(format!("{DB_FILE}.restore"));
    let _ = fs::remove_file(&staged);
    let staged_str = staged.to_str().ok_or("The folder path has characters the database can't use.")?;
    db::open(&source)?
        .execute("VACUUM INTO ?1", [staged_str])
        .map_err(|e| format!("Couldn't restore the backup: {e}"))?;
    let live = dir.join(DB_FILE);
    for suffix in ["-wal", "-shm", "-journal"] {
        let _ = fs::remove_file(dir.join(format!("{DB_FILE}{suffix}")));
    }
    fs::rename(&staged, &live).map_err(|e| format!("Couldn't put the backup in place: {e}"))
}

pub fn restore_backup(app: &AppHandle, file: &str, now: u64) -> Result<(), String> {
    restore_in(&data_dir(app)?, file, now)
}

/* Prompt copies: every skill and prompt as a Markdown file in
   <data folder>/prompts, rewritten after each change. The app reads the
   database; these are a readable copy that never depends on it. */

const PROMPTS_DIR: &str = "prompts";

/// A file name from the skill name, with the id's tail so equal names don't clash.
fn prompt_file_name(name: &str, id: &str) -> String {
    let base = sites::slugify(name);
    let tail: String = id.chars().rev().take(6).collect::<Vec<_>>().into_iter().rev().collect();
    format!("{base}-{tail}.md")
}

fn export_prompts_in(dir: &Path) -> Result<PathBuf, String> {
    let conn = db::open(&dir.join(DB_FILE))?;
    let prompts = dir.join(PROMPTS_DIR);
    // Write into a fresh folder, then swap, so a failed export leaves the old copy.
    let staging = dir.join(format!("{PROMPTS_DIR}.new"));
    let _ = sites::remove_dir(&staging);
    let groups = [
        ("idea-skills", db::list_skills(&conn)?),
        ("offer-skills", db::list_offer_skills(&conn)?),
        ("site-skills", db::list_site_skills(&conn)?),
    ];
    for (folder, skills) in &groups {
        let target = staging.join(folder);
        fs::create_dir_all(&target).map_err(|e| format!("Couldn't create {}: {e}", target.display()))?;
        for skill in skills {
            let text = format!("# {}\n\n{}\n", skill.name, skill.content.trim());
            fs::write(target.join(prompt_file_name(&skill.name, &skill.id)), text)
                .map_err(|e| format!("Couldn't write the copy of \"{}\": {e}", skill.name))?;
        }
    }
    if let Some(prompt) = db::get_setting(&conn, crate::LEAD_RESEARCH_PROMPT_SETTING)?.filter(|prompt| !prompt.trim().is_empty()) {
        fs::write(staging.join("lead-research-prompt.md"), format!("{}\n", prompt.trim()))
            .map_err(|e| format!("Couldn't write the lead research prompt copy: {e}"))?;
    }
    fs::write(
        staging.join("README.txt"),
        "Readable copies of the skills and prompts saved in Growth Engine's Settings.\r\n\
         The app keeps the real ones in growth-engine.db and rewrites these after every change.\r\n\
         To bring one back, paste its text into a new skill in Settings.\r\n",
    )
    .map_err(|e| format!("Couldn't write the prompts README: {e}"))?;
    sites::remove_dir(&prompts)?;
    fs::rename(&staging, &prompts).map_err(|e| format!("Couldn't update {}: {e}", prompts.display()))?;
    Ok(prompts)
}

pub fn export_prompts(app: &AppHandle) -> Result<PathBuf, String> {
    export_prompts_in(&data_dir(app)?)
}

/// Moves ideas saved by earlier versions (ideas.json) into the database.
pub fn import_legacy_ideas(app: &AppHandle) -> Result<usize, String> {
    let json_path = data_dir(app)?.join("ideas.json");
    db::import_legacy_json(&mut database(app)?, &json_path)
}

pub fn load_config(app: &AppHandle) -> Result<Option<Config>, String> {
    let path = default_dir(app)?.join(CONFIG_FILE);
    if !path.exists() {
        return Ok(None);
    }
    let raw = fs::read_to_string(&path).map_err(|e| format!("Couldn't read config.json: {e}"))?;
    serde_json::from_str(&raw)
        .map(Some)
        .map_err(|e| format!("config.json is corrupted ({e}). Fix or delete {}.", path.display()))
}

pub fn save_config(app: &AppHandle, config: &Config) -> Result<(), String> {
    let dir = default_dir(app)?;
    let raw = serde_json::to_string_pretty(config).map_err(|e| e.to_string())?;
    // Write-then-rename so a crash mid-write can't truncate the real file.
    let tmp = dir.join("config.json.tmp");
    fs::write(&tmp, raw).map_err(|e| format!("Couldn't save the token: {e}"))?;
    fs::rename(&tmp, dir.join(CONFIG_FILE)).map_err(|e| format!("Couldn't save the token: {e}"))
}

pub fn clear_config(app: &AppHandle) -> Result<(), String> {
    let path = default_dir(app)?.join(CONFIG_FILE);
    if path.exists() {
        fs::remove_file(&path).map_err(|e| format!("Couldn't remove the saved token: {e}"))?;
    }
    Ok(())
}

/// Gives a fresh install its first skill: the one edited in skill.md by
/// earlier versions, else the built-in template.
pub fn seed_skills(app: &AppHandle, now: u64) -> Result<(), String> {
    let legacy = data_dir(app)?.join("skill.md");
    let content = fs::read_to_string(&legacy)
        .ok()
        .filter(|content| !content.trim().is_empty())
        .unwrap_or_else(|| DEFAULT_SKILL.to_string());
    db::seed_skills(&database(app)?, &content, now)
}

/// Cover images live as files next to the database, named per idea.
fn images_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = data_dir(app)?.join(IMAGES_DIR);
    fs::create_dir_all(&dir).map_err(|e| format!("Couldn't create {}: {e}", dir.display()))?;
    Ok(dir)
}

/// Saves the picture for the idea and returns its file name.
pub fn save_image(app: &AppHandle, idea_id: &str, picture: &image::Picture, now: u64) -> Result<String, String> {
    let file = image_name(idea_id, now, picture.extension);
    fs::write(images_dir(app)?.join(&file), &picture.bytes).map_err(|e| format!("Couldn't save the image: {e}"))?;
    Ok(file)
}

/// Copies a video the user picked into the images folder and returns its file name.
pub fn copy_video(app: &AppHandle, idea_id: &str, from: &Path, now: u64) -> Result<String, String> {
    use std::io::Read;
    let describe = |e: std::io::Error| format!("Couldn't read the video: {e}");
    let mut start = Vec::new();
    let file = fs::File::open(from).map_err(describe)?;
    let size = file.metadata().map_err(describe)?.len();
    file.take(16).read_to_end(&mut start).map_err(describe)?;
    image::check_video(size, &start)?;

    let name = image_name(idea_id, now, "mp4");
    fs::copy(from, images_dir(app)?.join(&name)).map_err(|e| format!("Couldn't save the video: {e}"))?;
    Ok(name)
}

/// Where a saved image or video is, or `None` when the file is gone.
pub fn image_path(app: &AppHandle, file: &str) -> Result<Option<PathBuf>, String> {
    let path = images_dir(app)?.join(file);
    Ok(path.exists().then_some(path))
}

fn image_name(idea_id: &str, now: u64, extension: &str) -> String {
    let safe_id: String = idea_id.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').collect();
    format!("{safe_id}-{now}.{extension}")
}

/// The saved image as a data URL, or `None` when the file is gone.
pub fn read_image(app: &AppHandle, file: &str) -> Result<Option<String>, String> {
    let path = images_dir(app)?.join(file);
    if !path.exists() {
        return Ok(None);
    }
    let bytes = fs::read(&path).map_err(|e| format!("Couldn't read the image: {e}"))?;
    let extension = path.extension().and_then(|ext| ext.to_str()).unwrap_or("png");
    Ok(Some(image::to_data_url(&bytes, extension)))
}

fn template_assets_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = data_dir(app)?.join(TEMPLATE_ASSETS_DIR);
    fs::create_dir_all(&dir).map_err(|e| format!("Couldn't create {}: {e}", dir.display()))?;
    Ok(dir)
}

/// The path of one template picture. Names come from saved designs, so
/// anything that could point outside the folder is refused.
fn template_asset_path(app: &AppHandle, file: &str) -> Result<PathBuf, String> {
    if file.is_empty() || file.starts_with('.') || file.contains(['/', '\\', ':']) {
        return Err("That picture name isn't valid.".into());
    }
    Ok(template_assets_dir(app)?.join(file))
}

/// Saves a picture used in a template and returns its file name.
pub fn save_template_asset(app: &AppHandle, picture: &image::Picture, now: u64) -> Result<String, String> {
    let name = |number: u64| format!("img-{number}.{}", picture.extension);
    // Two pictures of one design can be saved within the same millisecond.
    let mut number = now;
    while template_asset_path(app, &name(number))?.exists() {
        number += 1;
    }
    let file = name(number);
    fs::write(template_asset_path(app, &file)?, &picture.bytes).map_err(|e| format!("Couldn't save the picture: {e}"))?;
    Ok(file)
}

/// The picture as a data URL, or `None` when the file is gone.
pub fn read_template_asset(app: &AppHandle, file: &str) -> Result<Option<String>, String> {
    let path = template_asset_path(app, file)?;
    if !path.exists() {
        return Ok(None);
    }
    let bytes = fs::read(&path).map_err(|e| format!("Couldn't read the picture: {e}"))?;
    Ok(Some(image::to_data_url(&bytes, path.extension().and_then(|ext| ext.to_str()).unwrap_or("png"))))
}

/// Best effort: a leftover file only costs disk space.
pub fn delete_image(app: &AppHandle, file: &str) {
    if let Ok(dir) = images_dir(app) {
        let _ = fs::remove_file(dir.join(file));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("ge-store-test-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn setting(dir: &Path) -> Option<String> {
        db::get_setting(&db::open(&dir.join(DB_FILE)).unwrap(), "research_prompt").unwrap()
    }

    #[test]
    fn backups_are_made_pruned_and_restored() {
        let dir = temp("backups");
        let conn = db::open(&dir.join(DB_FILE)).unwrap();
        db::create_site_skill(&conn, "Mine", "My prompt", 1).unwrap();
        drop(conn);

        let first = backup_in(&dir, 1_000).unwrap();
        assert_eq!(first.file, "growth-engine-1000.db");
        for stamp in 2..=(KEEP_BACKUPS as u64 + 3) {
            backup_in(&dir, 1_000 + stamp).unwrap();
        }
        let list = list_backups_in(&dir).unwrap();
        assert_eq!(list.len(), KEEP_BACKUPS);
        assert!(list[0].created_at > list[1].created_at && list[0].size > 0);
        assert!(!list.iter().any(|backup| backup.file == first.file), "the oldest are pruned");

        // Lose the skill, then bring it back from a backup.
        let conn = db::open(&dir.join(DB_FILE)).unwrap();
        let id = db::list_site_skills(&conn).unwrap()[0].id.clone();
        db::delete_site_skill(&conn, &id).unwrap();
        drop(conn);
        restore_in(&dir, &list[0].file, 9_999).unwrap();
        let skills = db::list_site_skills(&db::open(&dir.join(DB_FILE)).unwrap()).unwrap();
        assert_eq!(skills[0].content, "My prompt");
        // The state before the restore was saved too.
        assert_eq!(list_backups_in(&dir).unwrap()[0].created_at, 9_999);

        assert!(restore_in(&dir, "../growth-engine.db", 1).is_err());
        assert!(restore_in(&dir, "growth-engine-5.db", 1).is_err());
        fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn prompts_are_copied_as_readable_files() {
        let dir = temp("prompts");
        let conn = db::open(&dir.join(DB_FILE)).unwrap();
        db::create_site_skill(&conn, "Bold landing", "Big hero.", 1).unwrap();
        db::create_offer_skill(&conn, "Bold landing", "Same name, other kind.", 2).unwrap();
        db::set_setting(&conn, crate::LEAD_RESEARCH_PROMPT_SETTING, Some("Research well.")).unwrap();
        drop(conn);

        let prompts = export_prompts_in(&dir).unwrap();
        let site_files: Vec<_> = fs::read_dir(prompts.join("site-skills")).unwrap().flatten().collect();
        assert_eq!(site_files.len(), 1);
        assert_eq!(fs::read_to_string(site_files[0].path()).unwrap(), "# Bold landing\n\nBig hero.\n");
        assert_eq!(fs::read_dir(prompts.join("offer-skills")).unwrap().count(), 1);
        assert_eq!(fs::read_to_string(prompts.join("lead-research-prompt.md")).unwrap(), "Research well.\n");

        // A deleted skill disappears from the copies on the next export.
        let conn = db::open(&dir.join(DB_FILE)).unwrap();
        let id = db::list_site_skills(&conn).unwrap()[0].id.clone();
        db::delete_site_skill(&conn, &id).unwrap();
        drop(conn);
        export_prompts_in(&dir).unwrap();
        assert_eq!(fs::read_dir(prompts.join("site-skills")).unwrap().count(), 0);
        fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn data_is_copied_and_an_existing_database_is_only_replaced_when_asked() {
        let from = temp("from");
        let to = temp("to");
        db::set_setting(&db::open(&from.join(DB_FILE)).unwrap(), "research_prompt", Some("mine")).unwrap();
        fs::create_dir_all(from.join(IMAGES_DIR)).unwrap();
        fs::write(from.join(IMAGES_DIR).join("a-1.png"), b"png").unwrap();

        copy_data(&from, &to, MoveMode::Copy).unwrap();
        assert_eq!(setting(&to).as_deref(), Some("mine"));
        assert_eq!(fs::read(to.join(IMAGES_DIR).join("a-1.png")).unwrap(), b"png");
        // The old folder stays as a backup.
        assert_eq!(setting(&from).as_deref(), Some("mine"));

        db::set_setting(&db::open(&from.join(DB_FILE)).unwrap(), "research_prompt", Some("newer")).unwrap();
        assert_eq!(copy_data(&from, &to, MoveMode::Copy).unwrap_err(), TARGET_HAS_DATABASE);
        assert_eq!(setting(&to).as_deref(), Some("mine"));

        copy_data(&from, &to, MoveMode::Replace).unwrap();
        assert_eq!(setting(&to).as_deref(), Some("newer"));

        fs::remove_dir_all(&from).unwrap();
        fs::remove_dir_all(&to).unwrap();
    }
}
