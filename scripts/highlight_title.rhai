import "scripts/config" as cfg;

let title = params[0];

title.trim();

let title_rg = RegexCaseInsensitive("(?P<key>\\b(?:" + cfg::title_rg + ")\\b)");
let title = title_rg.replace_all(title, "<span class=\"highlight-title\">$key</span>");

title