//! Cover texts: the AI agent writes the words of a cover template for a
//! post. The picture itself is drawn by the UI from the template.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};

use crate::plan;

/// The most posts asked for in one prompt; the UI sends more in batches.
pub const MAX_POSTS: usize = 5;

/// The post's hook and argument come first, so a long post is cut here.
const MAX_POST_CHARS: usize = 1500;

/// One text of the template the agent has to write.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Field {
    pub id: String,
    /// heading, title, paragraph, list or badge.
    pub kind: String,
    #[serde(default)]
    pub hint: String,
    pub max_chars: u32,
}

#[derive(Debug, Deserialize)]
pub struct Post {
    pub id: String,
    pub title: String,
    #[serde(default)]
    pub text: String,
}

/// The texts written for one post: field id → text. A list has one item per line.
#[derive(Debug, PartialEq, Serialize)]
pub struct Written {
    pub id: String,
    pub texts: BTreeMap<String, String>,
}

#[derive(Deserialize)]
struct Reply {
    post: usize,
    texts: BTreeMap<String, Value>,
}

pub fn build_prompt(fields: &[Field], posts: &[Post]) -> String {
    let mut prompt = String::from(
        "Write the short texts that go on social media cover images. Do not use any tools; answer right away.\n\n\
         Write every field below for every post.\n\n## Fields\n",
    );
    for field in fields {
        let hint = field.hint.trim();
        prompt.push_str(&format!("- \"{}\": {}, at most {} characters", field.id, field.kind, field.max_chars));
        if field.kind == "list" {
            prompt.push_str(" in total, one item per line, separated by \\n and without bullets");
        }
        if !hint.is_empty() {
            prompt.push_str(&format!(". {hint}"));
        }
        prompt.push('\n');
    }
    prompt.push_str("\n## Posts\n");
    for (index, post) in posts.iter().enumerate() {
        let text: String = post.text.trim().chars().take(MAX_POST_CHARS).collect();
        prompt.push_str(&format!("### Post {}\nTitle: {}\n{}\n\n", index + 1, post.title.trim(), text));
    }
    prompt.push_str(
        "## Rules\n\
         - Write in the language of the post.\n\
         - Never go over a field's character limit. Shorter is better.\n\
         - Use only facts, numbers and quotes found in the post.\n\
         - If the post has nothing for a field, give it an empty string.\n\
         - Plain text only: no markdown, hashtags or emoji. The fields of one post must not repeat each other.\n\n\
         Answer with only a JSON array, one object per post, in this shape:\n\
         [{\"post\": 1, \"texts\": {\"<field id>\": \"<text>\"}}]\n",
    );
    prompt
}

/// A list may come back as an array; everything else is one string.
fn plain(value: Value) -> String {
    match value {
        Value::String(text) => text.trim().to_string(),
        Value::Array(items) => items.into_iter().map(plain).filter(|item| !item.is_empty()).collect::<Vec<_>>().join("\n"),
        Value::Number(number) => number.to_string(),
        _ => String::new(),
    }
}

/// Reads the agent's answer. Posts it skipped or left empty are missing.
pub fn parse(output: &str, fields: &[Field], posts: &[Post]) -> Result<Vec<Written>, String> {
    let replies = plan::parse_array(output, |reply: &Reply| (1..=posts.len()).contains(&reply.post), "cover texts")?;
    let mut seen = BTreeSet::new();
    Ok(replies
        .into_iter()
        .filter(|reply| seen.insert(reply.post))
        .map(|reply| Written {
            id: posts[reply.post - 1].id.clone(),
            texts: reply
                .texts
                .into_iter()
                .filter(|(id, _)| fields.iter().any(|field| field.id == *id))
                .map(|(id, value)| (id, plain(value)))
                .collect(),
        })
        .filter(|written| written.texts.values().any(|text| !text.is_empty()))
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fields() -> Vec<Field> {
        vec![
            Field { id: "h1".into(), kind: "heading".into(), hint: "The hook".into(), max_chars: 60 },
            Field { id: "l1".into(), kind: "list".into(), hint: String::new(), max_chars: 120 },
        ]
    }

    fn posts() -> Vec<Post> {
        ["a", "b"].map(|id| Post { id: id.into(), title: format!("Title {id}"), text: "x".repeat(2000) }).into()
    }

    #[test]
    fn the_prompt_names_every_field_and_cuts_long_posts() {
        let prompt = build_prompt(&fields(), &posts());
        assert!(prompt.contains("\"h1\": heading, at most 60 characters. The hook"));
        assert!(prompt.contains("one item per line"));
        assert!(prompt.contains("### Post 2\nTitle: Title b"));
        assert!(!prompt.contains(&"x".repeat(MAX_POST_CHARS + 1)));
    }

    #[test]
    fn answers_are_matched_to_posts_and_unknown_parts_dropped() {
        let output = r#"Sure: [{"post":2,"texts":{"h1":" Hook ","l1":["One","Two"],"zz":"?"}},{"post":9,"texts":{"h1":"x"}},{"post":1,"texts":{"h1":""}},{"post":2,"texts":{"h1":"Again"}}]"#;
        let written = parse(output, &fields(), &posts()).unwrap();
        assert_eq!(
            written,
            [Written { id: "b".into(), texts: [("h1".into(), "Hook".into()), ("l1".into(), "One\nTwo".into())].into() }]
        );
        assert!(parse("no json", &fields(), &posts()).is_err());
    }
}
