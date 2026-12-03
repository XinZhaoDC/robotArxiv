/* Expand or collapse with Alt+E, leaving Tab available for keyboard navigation. */
let expanded = false;
document.addEventListener("keydown", event => {
    if (event.altKey && event.code === "KeyE" && !event.repeat) {
        event.preventDefault();
        expanded = !expanded;
        document.querySelectorAll("details").forEach(detail => detail.open = expanded);
    }
});

/* Switch Theme */
const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');

function switchTheme(e) {
    if (e.target.checked) {
        document.documentElement.setAttribute('data-theme', 'light');
        document.getElementById("theme-icon").className = "ri-sun-line";
        localStorage.setItem('theme', 'light'); //add this
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.getElementById("theme-icon").className = "ri-moon-line";
        localStorage.setItem('theme', 'dark'); //add this
    }
}

toggleSwitch.addEventListener('change', switchTheme, false);
const currentTheme = localStorage.getItem('theme') ? localStorage.getItem('theme') : null;
if (currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'light') {
        toggleSwitch.checked = true;
    }
}

const timestamp = document.getElementById("build-timestamp");
const timestamp_local = new Date(timestamp.getAttribute("datetime")).toLocaleString();

const badge = document.getElementById("build-timestamp-badge");
// badge.src = `https://img.shields.io/github/workflow/status/mlnlp-world/myarxiv/Update?=${timestamp_local}&style=for-the-badge`

const priorityTopics = [
    {
        label: "SLAM & mapping",
        direct: /\b(?:slam|[lvc]slam|c[- ]slam|simultaneous locali[sz]ation and mapping|(?:lidar|laser|visual|radar|inertial)(?:[-\s]+inertial)?[-\s]+(?:odometry|locali[sz]ation|mapping)|loop[-\s]+closures?|place[-\s]+recognition|map[-\s]+merging)\b/i,
    },
    {
        label: "Robust geometry",
        direct: /\b(?:(?:point[-\s]+(?:clouds?|sets?)|scan|3d)[-\s]+(?:registration|alignment|matching)|(?:registration|alignment|matching)\s+of\s+(?:3d\s+)?point[-\s]+clouds?)\b/i,
        object: /\b(?:point[-\s]+(?:clouds?|sets?)|rigid[-\s]+(?:alignment|registration|transformations?|motions?)|relative[-\s]+poses?|geometric[-\s]+(?:matches|matching|correspondences?)|3d[-\s]+correspondences?)\b|\bSE\s*\(\s*[23]\s*\)/i,
        problem: /\b(?:outlier[-\s]+(?:rejection|removal|filtering|ratios?)|(?:high|extreme)[-\s]+outlier|(?:correspondence|compatibility)[-\s]+graphs?|maxim(?:al|um)[-\s]+cliques?|(?:maximum|global)[-\s]+consensus|consensus[-\s]+maximi[sz]ation|low[-\s]+overlap|inlier[-\s]+(?:identification|selection)|truncated[-\s]+least[-\s]+squares|geometric[-\s]+verification|geometric[-\s]+degeneracy|data[-\s]+association)\b/i,
    },
    {
        label: "Graph optimization",
        direct: /\b(?:pose[-\s]+graph[-\s]+optimi[sz]ation|rotation[-\s]+(?:averaging|synchroni[sz]ation)|pose[-\s]+synchroni[sz]ation|synchroni[sz]ation (?:over|on) (?:the )?special euclidean group)\b|\bsynchroni[sz]ation (?:over|on) SE\s*\(\s*[23d]\s*\)/i,
        object: /\b(?:pose[-\s]+graphs?|factor[-\s]+graphs?|relative[-\s]+(?:poses?|rotations?)|rotation[-\s]+groups?|lie[-\s]+groups?)\b|\b(?:SE|SO)\s*\(\s*[23d]\s*\)/i,
        problem: /\b(?:incremental[-\s]+(?:smoothing|inference|optimi[sz]ation)|fixed[-\s]+lag[-\s]+smoothing|(?:robust|distributed|decentrali[sz]ed)[-\s]+(?:optimi[sz]ation|estimation|inference)|graph[-\s]+partitioning|(?:semidefinite|SDP)[-\s]+relaxation|certifiabl[ey]|consensus[-\s]+ADMM|synchroni[sz]ation|marginali[sz]ation|preconditioning|bayes[-\s]+trees?|isam2?)\b/i,
    },
    {
        label: "Multi-robot coordination",
        object: /\b(?:multi[-\s]?(?:robots?|uavs?|aavs?)|inter[-\s]?robots?|cross[-\s]?robots?|teams? of robots|robot(?:ic)?[-\s]+(?:teams?|swarms?|fleets?))\b/i,
        problem: /\b(?:task[-\s]+(?:allocation|assignment|planning)|(?:joint|cooperative|collaborative)[-\s]+exploration|exploration|frontier[-\s]+(?:detection|selection|assignment)|(?:distributed|cooperative|decentrali[sz]ed)[-\s]+(?:planning|navigation)|map[-\s]+(?:sharing|exchange|fusion|merging|compression)|loop[-\s]+closure[-\s]+(?:selection|prioriti[sz]ation)|(?:limited|constrained|intermittent|lossy)[-\s]+(?:communication|connectivity|bandwidth)|(?:communication|bandwidth|computation)[-\s]+(?:constraints?|budgets?|overhead|limitations?|bottlenecks?)|(?:bandwidth|communication|resource)[-\s]+(?:limited|constrained|efficient)|rendezvous)\b/i,
    },
    {
        label: "Forest sensing & surveying",
        object: /\b(?:(?<!random[-\s])(?<!isolation[-\s])forest(?:s|ry|ed)?|woodlands?|bamboo|individual[-\s]+trees?|tree[-\s]+(?:crowns?|trunks?|stems?|instances?|level)|stem[-\s]+diameters?|diameter[-\s]+at[-\s]+breast[-\s]+height|under[-\s]?(?:canopy|story|storey))\b/i,
        problem: /\b(?:lidar|laser[-\s]+scans?|laser[-\s]+scanning|point[-\s]+clouds?|slam|RGB[-\s]?D|photogrammetry|3d[-\s]+(?:mapping|reconstruction|segmentation)|stem[-\s]+(?:detection|segmentation)|(?:tree|crown)[-\s]+(?:segmentation|delineation|inventor(?:y|ies))|terrain[-\s]+traversability)\b/i,
    },
];

const priorityTitleContext = /\b(?:3d|lidar|robot(?:s|ic|ics)?|point[-\s]+clouds?|locali[sz]ation|odometry|poses?|maps?|mapping|registration|alignment|navigation)\b/i;

function normalizePaperText(text) {
    return text.replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, " ").trim();
}

function findPriorityTopics(paperTitle, paperAbstract) {
    const title = normalizePaperText(paperTitle);
    const abstract = normalizePaperText(paperAbstract);
    const passages = [title, ...abstract.split(/(?<=[.!?])\s+/)];
    const hasTitleContext = priorityTitleContext.test(title);

    return priorityTopics.filter(({ direct, object, problem }) => {
        if (direct?.test(title) || (hasTitleContext && direct?.test(abstract))) return true;
        if (!object) return false;

        const objectInTitle = object.test(title);
        const problemInTitle = problem.test(title);

        // Pair evidence within a passage, or join it to evidence in the title.
        return passages.some(passage => (objectInTitle || object.test(passage))
            && (problemInTitle || problem.test(passage)));
    }).map(topic => topic.label);
}

const authorMatchLabels = {
    followed: "Followed",
    coauthor: "Co-author match",
    "name-only": "Name match",
};

function addAuthorBadges(element, heading) {
    const byline = [...element.querySelectorAll(".paper-author")];
    const matches = findAuthorMatches(byline.map(author => author.textContent));
    for (const match of matches) {
        const style = match.status === "name-only" ? "author-name-only" : "highlight-author";
        byline[match.index].classList.add(style);

        const label = document.createElement("span");
        label.classList.add("paper-author-badge", style);
        label.textContent = authorMatchLabels[match.status] + " · " + match.name;
        if (match.coauthors.length) {
            label.title = "Known co-authors on this paper: " + match.coauthors.join(", ");
        }
        heading.append(" ", label);
    }
    return matches;
}

function readPaper(element, isRobotics) {
    const url = element.querySelector(".paper-link").getAttribute("href") ?? "";
    const arxiv = url.match(/^https?:\/\/(?:www\.)?arxiv\.org\/abs\/([^?#]+?)(?:v(\d+))?\/?(?:[?#].*)?$/i);
    const topics = findPriorityTopics(
        element.querySelector(".paper-title").textContent,
        element.querySelector(".paper-abstract").textContent,
    );
    const heading = element.querySelector(".article-expander-title");
    if (topics.length) {
        const labels = document.createElement("span");
        labels.className = "paper-topics";
        labels.textContent = topics.join(" · ");
        heading.append(" ", labels);
    }
    const authorMatches = addAuthorBadges(element, heading);

    return {
        element,
        id: arxiv?.[1].toLowerCase(),
        version: Number(arxiv?.[2] ?? 0),
        updated: Date.parse(element.dataset.updated) || 0,
        isRobotics,
        priority: topics.length > 0,
        hasFollowedAuthor: authorMatches.some(match => match.status !== "name-only"),
        hasPossibleAuthor: authorMatches.length > 0,
    };
}

function initializePaperFilter() {
    const toolbar = document.getElementById("paper-filter");
    if (!toolbar) return;

    const priorityOnly = document.getElementById("priority-only");
    const authorFilter = document.getElementById("author-filter");
    const totalOutput = document.getElementById("paper-count");
    const days = [...document.querySelectorAll(".day-container")];
    const subjects = [...document.querySelectorAll(".subject-group")].map(element => ({
        element,
        countOutput: element.querySelector(".subject-paper-count"),
        papers: [...element.querySelectorAll(".paper-item")].map(paper => (
            readPaper(paper, element.dataset.subject === "Robotics")
        )),
    }));

    // Keep the newest revision across dates and categories. Favor Robotics when revisions tie.
    const latestById = new Map();
    for (const { papers } of subjects) {
        for (const paper of papers) {
            if (!paper.id) continue;
            const existing = latestById.get(paper.id);
            if (!existing
                || paper.updated > existing.updated
                || (paper.updated === existing.updated && paper.version > existing.version)
                || (paper.updated === existing.updated && paper.version === existing.version
                    && paper.isRobotics && !existing.isRobotics)) {
                latestById.set(paper.id, paper);
            }
        }
    }

    function updatePaperList() {
        const authorMode = authorFilter.value;
        let total = 0;
        for (const { element, countOutput, papers } of subjects) {
            let count = 0;
            for (const paper of papers) {
                const isUnique = !paper.id || latestById.get(paper.id) === paper;
                const matchesAuthor = authorMode === "all"
                    || (authorMode === "followed" ? paper.hasFollowedAuthor : paper.hasPossibleAuthor);
                const shown = isUnique && (!priorityOnly.checked || paper.priority) && matchesAuthor;
                paper.element.hidden = !shown;
                if (shown) count++;
            }
            element.hidden = count === 0;
            countOutput.textContent = count;
            total += count;
        }
        for (const day of days) {
            day.hidden = !day.querySelector(".subject-group:not([hidden])");
        }
        totalOutput.textContent = total === 1 ? "1 paper" : total + " papers";
    }

    priorityOnly.addEventListener("change", updatePaperList);
    authorFilter.addEventListener("change", updatePaperList);
    updatePaperList();
    toolbar.hidden = false;
}

initializePaperFilter();
