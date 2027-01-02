const watchedAuthors = [
    // Robotics
    "Wolfram Burgard", "Andrew Davison", "Pieter Abbeel", "Daniel Cremers", "Sebastian Thrun",
    "Michael Kaess",
    { name: "Ian D. Reid", aliases: ["Ian D Reid", "Ian Reid"] },
    "Johannes L. Schönberger", "Luca Carlone", "Davide Scaramuzza", "Cyrill Stachniss", "Dieter Fox",
    "Marc Pollefeys", "Roland Siegwart", "Michael Milford", "Hugh Durrant-Whyte", "Vijay Kumar",
    "J.M. Martínez Montiel", "Sebastian Scherer",
    { name: "Raúl Mur-Artal", aliases: ["Raul Mur-Artal", "Raúl Mur Artal", "RaúlMurArtal"] },
    "Jonathan P. How", "Frank Dellaert", "Timothy D. Barfoot", "Nicholas Roy", "Sven Koenig",
    "Cesar Cadena", "Margarita Chli", "Nikolay Atanasov",
    {
        name: "John J. Leonard",
        aliases: ["John J Leonard"],
        uncertainAliases: ["John Leonard"],
        coauthors: ["Luca Carlone", "Afonso S. Bandeira", "David M. Rosen"],
    },
    "Stergios I. Roumeliotis", "Patricio Vela", "Maurice Fallon", "David Murray",
    { name: "Jakob Engel", aliases: ["Jakob J. Engel", "Jakob J Engel"] },
    "Jörg Stückler",
    { name: "Niko Sünderhauf", aliases: ["Niko Suenderhauf"] },
    "Yasir Latif", "Yuke Zhu", "Shaojie Shen",
    { name: "Ming Liu", ambiguous: true },
    { name: "Yue Wang", ambiguous: true },
    "Fei Gao", "Fu Zhang", "Hesheng Wang", "Lihua Xie", "Ji Zhang",
    { name: "Yong Liu", ambiguous: true },
    "Shoudong Huang",
    "Guoquan Huang", "Brendan Englot", "Guofeng Zhang",
    { name: "Lin Zhang", ambiguous: true },
    "Tin Lun Lam",
    "Danping Zou", "Tong Qin", "Heng Yang", "Ken Sakurada", "Shuji Oishi", "Pyojin Kim", "Yunhui Liu",
    "Zichao Zhang", "Wenchao Ding", "Shenghai Yuan", "Ayoung Kim", "Huan Yin", "Xieyuanli Chen",
    "Ling Pei", "Peng Yin", "Boyu Zhou",
    "Jiarong Lin",
    "Kevin Doherty", "Yue Pan", "Hermann Blum", "Tixiao Shan", "Turcan Tuna", "Xingxing Zuo",
    "Kasra Khosoussi", "Shuhui Bu", "Sören Schwertfeger", "Laurent Kneip", "Ryan M. Eustice",
    "Han Wang", "Dinesh Atchuthan", "Joan Solà", "Ram Vasudevan", "Joshua Gary Mangelson", "Xu Liu",
    "Pierre-Yves Lajoie",
    { name: "Yu Wang", ambiguous: true },
    "Fangcheng Zhu", "Yixi Cai", "Yuwei Wu",
    { name: "Yipu Zhao", aliases: ["YipuZhao"] },
    "Hui Cheng", "Liangming Chen", "Christian Forster", "Kurt Konolige", "Giorgio Grisetti",

    // Inertial navigation
    "Naser El-Sheimy", "Xiaoji Niu",
    "Jianhao Jiao",

    // Computer vision and AI
    "Luc Van Gool", "Andrew Zisserman", "Yoshua Bengio",
    "Kaiming He",
    { name: "Yuan Liu", ambiguous: true },
    "Hang Zhao",

    // Other
    "Bisheng Yang",
    { name: "Cheng Wang", ambiguous: true },
    "George Vosselman", "Yu-Shen Liu", "Jonathan Li",

    // Pose synchronization and collaborative SLAM (arXiv:1612.07386, 2106.14386, 2205.12402).
    {
        name: "David M. Rosen",
        aliases: ["David M Rosen"],
        uncertainAliases: ["David Rosen"],
        coauthors: ["Luca Carlone", "John J. Leonard", "Afonso S. Bandeira"],
    },
    "Yulun Tian",
    {
        name: "Christopher E. Denniston",
        aliases: ["Christopher E Denniston"],
        uncertainAliases: ["Christopher Denniston"],
        coauthors: ["Kamak Ebadi", "Gaurav S. Sukhatme", "Luca Carlone"],
    },

    // Robust registration and forest point clouds (arXiv:2205.07404, 2309.08471).
    "Pengcheng Wei", "Jonathan Henrich", "Jan van Delden",
];

function normalizeAuthorName(name) {
    return name.normalize("NFKC")
        .replace(/[\u2010-\u2015\u2212]/g, "-")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

const watchedAuthorNames = new Map();
for (const entry of watchedAuthors) {
    const { name, aliases = [], uncertainAliases = [], ambiguous = false, coauthors = [] } =
        typeof entry === "string" ? { name: entry } : entry;
    const evidence = coauthors.map(name => ({ name, key: normalizeAuthorName(name) }));
    for (const spelling of [name, ...aliases]) {
        watchedAuthorNames.set(normalizeAuthorName(spelling), { name, uncertain: ambiguous, evidence });
    }
    for (const spelling of uncertainAliases) {
        watchedAuthorNames.set(normalizeAuthorName(spelling), { name, uncertain: true, evidence });
    }
}

function findAuthorMatches(byline) {
    const keys = byline.map(normalizeAuthorName);
    const authorKeys = new Set(keys);
    return keys.flatMap((key, index) => {
        const record = watchedAuthorNames.get(key);
        if (!record) return [];

        const coauthors = record.evidence
            .filter(coauthor => coauthor.key !== key && authorKeys.has(coauthor.key))
            .map(coauthor => coauthor.name);
        const status = coauthors.length ? "coauthor" : record.uncertain ? "name-only" : "followed";
        return [{ index, name: record.name, status, coauthors }];
    });
}
