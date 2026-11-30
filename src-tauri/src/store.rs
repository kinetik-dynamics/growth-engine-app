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

    // Lead sites, without their installed packages (the preview reinstalls).
    let sites = from.join(SITES_DIR);
    if sites.is_dir() {
        let target_sites = to.join(SITES_DIR);
        // Replacing: the old sites there belong to the database being replaced.
        sites::remove_dir(&target_sites)?;
        sites::copy_tree(&sites, &target_sites)?;
    }
    Ok(())
}

/// Where the lead sites live: one project folder per site.
pub fn sites_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = data_dir(app)?.join(SITES_DIR);
    fs::create_dir_all(&dir).map_err(|e| format!("Couldn't create {}: {e}", dir.display()))?;
    Ok(dir)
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
    let safe_id: String = idea_id.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').collect();
    let file = format!("{safe_id}-{now}.{}", picture.extension);
    fs::write(images_dir(app)?.join(&file), &picture.bytes).map_err(|e| format!("Couldn't save the image: {e}"))?;
    Ok(file)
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
