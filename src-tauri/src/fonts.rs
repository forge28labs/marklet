use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FontList {
    pub families: Vec<String>,
}

/// Enumerates the font families installed on the system.
///
/// Used by the preferences dialog to offer every installed family in the font
/// selectors. Names are returned sorted and de-duplicated.
#[tauri::command]
pub fn list_system_fonts() -> Result<FontList, String> {
    let families = font_kit::source::SystemSource::new()
        .all_families()
        .map_err(|error| format!("Could not enumerate system fonts: {error}"))?;

    let mut families: Vec<String> = families
        .into_iter()
        .filter(|family| !family.trim().is_empty())
        .map(|family| family.trim().to_string())
        .collect();
    families.sort_by_key(|family| family.to_lowercase());
    families.dedup();

    Ok(FontList { families })
}
