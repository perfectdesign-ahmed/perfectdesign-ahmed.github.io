

/* =========================================================
   SUPABASE CONFIGURATION
========================================================= */

/*
    ضع بيانات مشروع Supabase هنا.

    SUPABASE_URL:
    من:
    Supabase Dashboard
    → Project Settings
    → API

    SUPABASE_ANON_KEY:
    استخدم publishable/anon key فقط.

    لا تضع service_role key هنا.
*/

const SUPABASE_URL =
    "https://vliimjhqsabwilpvvukz.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_a_49OoACSdZDpSrPdzvnfA_C8gxaxwE";


/* اسم Storage Bucket */

const STORAGE_BUCKET =
    "project-images";


/* إنشاء Supabase Client */

let supabaseClient = null;

function initSupabaseClient() {

    if (supabaseClient) return;

    try {

        if (window.supabase && isSupabaseConfigured()) {

            supabaseClient =
                window.supabase.createClient(
                    SUPABASE_URL,
                    SUPABASE_ANON_KEY
                );

        }

    } catch (e) { console.warn(e); }

}


/* مكتبة Supabase بتتحمل بعد أول رسم للصفحة، عشان الشاشة تظهر فورًا */

function loadSupabaseLib(done) {

    const s = document.createElement("script");

    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

    s.async = true;

    s.onload = function () { done(); };

    s.onerror = function () {
        console.warn("Supabase library failed to load");
        done();
    };

    document.head.appendChild(s);

}

/* =========================================================
   SETTINGS
========================================================= */

/* كلمة مرور الأدمن: غيّرها من هنا */
const PASSWORD_HASH = "df1dff3288bcf14e4d64f88201baec5e91a1a1c510ad5c29056b165fbc109011";
async function sha256Hex(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("");}

/* =========================================================
   مشاريع ثابتة (روابط صور مباشرة)
   لإضافة مشروع: انسخ كتلة واحدة وغيّر البيانات.
   category: residential | facades | furniture | realestate |
             shopdrawing | dressing | kitchens | admin
========================================================= */
;


/* =========================================================
   CATEGORIES
========================================================= */

/* =========================================================
   CATEGORIES (اسم كل نوع شغل زي ما هو) + الأقسام المعروضة
========================================================= */

const CAT_META = {

    residential: { title: "سكني", badge: "RESIDENTIAL" },
    facades:     { title: "واجهات ومداخل", badge: "FACADES" },
    furniture:   { title: "بلان فرش", badge: "FURNITURE PLAN" },
    realestate:  { title: "مخططات تسويق", badge: "REAL ESTATE" },
    shopdrawing: { title: "شوب دروينج", badge: "SHOP DRAWING" },
    dressing:    { title: "دريسنج", badge: "DRESSING" },
    kitchens:    { title: "مطابخ", badge: "KITCHENS" },
    admin:       { title: "إداري", badge: "ADMINISTRATIVE" },
    landplot:    { title: "تصميم أرض", badge: "LAND PLOT" }

};

/* اسم قديم لسه مستخدم في جاليري الصور */
const categories = CAT_META;

/* الأقسام اللي تظهر للزائر: خمس أقسام بس، وكل مشروع في مكانه */
const SECTIONS = [

    { id: "residential", num: "01", title: "سكني",
      sub: "تصميم داخلي للشقق والفلل: توزيع وخامات وإضاءة وتفاصيل تنفذ زي ما في الرندر.",
      cats: ["residential"] },

    { id: "administrative", num: "02", title: "إداري وتجاري",
      sub: "مكاتب وكافيهات ومحلات بهوية واضحة وتفاصيل محسوبة.",
      cats: ["admin"] },

    { id: "facades", num: "03", title: "واجهات ومداخل",
      sub: "واجهات ومداخل عمارات بحضور معماري واضح، نهار وليل.",
      cats: ["facades"] },

    { id: "furniture-plans", num: "04", title: "توزيع أثاث (بلان فرش)",
      sub: "بلان فرش يوضح كل متر وكل قطعة قبل التنفيذ.",
      cats: ["furniture"] },

    { id: "real-estate", num: "05", title: "مخططات تسويق عقاري",
      sub: "مخططات عرض تسويقي توضح الوحدات والمساحات.",
      cats: ["realestate"] },

    { id: "shop-drawing", num: "06", title: "رسومات تنفيذية (شوب دروينج)",
      sub: "مقاسات وتفاصيل تنفذ من غير لبس على الورشة.",
      cats: ["shopdrawing"] },

    { id: "dressing", num: "07", title: "دريسنج",
      sub: "غرف ملابس مصممة لاستغلال كل سنتيمتر وتنظيم أنيق.",
      cats: ["dressing"] },

    { id: "kitchens", num: "08", title: "مطابخ",
      sub: "مطابخ عملية بتفاصيل وخامات مدروسة.",
      cats: ["kitchens"] },

    { id: "land-plot", num: "09", title: "تصميم معماري لقطعة أرض",
      sub: "من كروكي الأرض للمخططات التنفيذية.",
      cats: ["landplot"] }

];

/* =========================================================
   PROJECT DATA
========================================================= */

let projects = [];


/* =========================================================
   SUPABASE CONNECTION CHECK
========================================================= */

function isSupabaseConfigured() {

    return (
        SUPABASE_URL &&
        SUPABASE_ANON_KEY &&
        !SUPABASE_URL.includes("ضع_") &&
        !SUPABASE_ANON_KEY.includes("ضع_")
    );

}


/* =========================================================
   LOADING
========================================================= */

function showLoading(text = "جاري التحميل...") {

    document
        .getElementById("loadingText")
        .textContent = text;

    document
        .getElementById("loadingOverlay")
        .classList.add("active");

}


function hideLoading() {

    document
        .getElementById("loadingOverlay")
        .classList.remove("active");

}


/* =========================================================
   LOAD PROJECTS FROM SUPABASE
========================================================= */

async function loadProjects() {

    if (!isSupabaseConfigured() || !supabaseClient) {

        projects = STATIC_PROJECTS.slice();

        renderProjects();

        return;

    }


    try {

        const { data, error } =
            await supabaseClient
                .from("projects")
                .select("*")
                .order("created_at", { ascending: false });


        if (error) throw error;


        const dbMap = {};

        (data || []).forEach(function (row) { dbMap[row.id] = row; });


        const dbProjects =
            (data || [])
                .filter(function (row) { return !row.hidden; })
                .map(function (project) {

                    const base =
                        STATIC_PROJECTS.find(function (x) { return x.id === project.id; }) || {};

                    return {

                        id: project.id,
                        category: project.category,
                        title: project.title,
                        description: project.description,

                        images:
                            Array.isArray(project.images)
                                ? project.images
                                : [],

                        pos:
                            (typeof project.pos === "number")
                                ? project.pos
                                : null,

                        /* keep my ranking and the plan flag for rows stored in the database */
                        score:
                            (typeof base.score === "number")
                                ? base.score
                                : 0,

                        plan:
                            !!base.plan

                    };

                });


        projects =
            STATIC_PROJECTS
                .filter(function (s) { return !dbMap[s.id]; })
                .concat(dbProjects);


        renderProjects();

    }

    catch (error) {

        /* الموقع بيفضل شغال بمشاريعه المدمجة لو قاعدة البيانات وقعت */

        console.warn("Projects load failed, keeping built-in projects:", error);

        if (!projects.length) projects = STATIC_PROJECTS.slice();

        renderProjects();

    }

}

/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHtml(text) {

    if (!text) return "";

    return String(text)
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;")
        .replace(/'/g,"&#039;");

}


/* =========================================================
   RENDER PROJECTS
========================================================= */


function pdAssetFix() {

    /* المشاريع المحفوظة في قاعدة البيانات فيها مسارات زي "images/x.jpg"،
       بنحوّلها لمسار مطلق. مسارات assets/ بتاعتنا بتفضل زي ما هي. */

    if (typeof projects === "undefined" || !Array.isArray(projects)) return;

    projects.forEach(function (p) {

        if (p && Array.isArray(p.images)) {

            p.images = p.images.map(function (u) {

                if (typeof u !== "string" || !u) return u;
                if (u.charAt(0) === "/" || u.charAt(0) === "#") return u;
                if (/^(https?:|data:|blob:)/i.test(u)) return u;
                if (u.indexOf("assets/") === 0) return u;

                return "/" + u;

            });

        }

    });

}

function pdImageSize(path) {

    if (window.PD_IMG_SIZE && PD_IMG_SIZE[path]) return PD_IMG_SIZE[path];

    return null;

}


function buildProjectCard(project, section, index, isAdmin) {

    const card = document.createElement("article");

    card.className = "project-card";

    card.dataset.id = project.id;


    const firstImage =
        (project.images && project.images.length)
            ? project.images[0]
            : "";


    const imageCount =
        project.images ? project.images.length : 0;


    const facts =
        (window.PD_FACTS && PD_FACTS[project.id])
            ? PD_FACTS[project.id]
            : {};


    const factBits = [];

    if (facts.service) factBits.push(facts.service);
    if (facts.city) factBits.push(facts.city);
    if (facts.area) factBits.push(facts.area);
    if (facts.year) factBits.push(facts.year);



    const dim = pdImageSize(firstImage);

    const eager = (section.id === "residential" && index < 3);

    const badge =
        CAT_META[project.category]
            ? CAT_META[project.category].title
            : section.title;


    card.innerHTML =

        (isAdmin
            ? '<button class="edit-project" title="تعديل المشروع" ' +
              'onclick="event.stopPropagation(); openEdit(\'' + project.id + '\')">✎</button>' +
              '<button class="delete-project" title="حذف المشروع" ' +
              'onclick="event.stopPropagation(); deleteProject(\'' + project.id + '\')">×</button>'
            : "") +

        '<div class="project-image' + (project.plan ? " is-plan" : "") + '">' +
            '<img src="' + firstImage + '" alt="' + escapeHtml(project.title) + ' — Perfect Design"' +
            (dim ? ' width="' + dim[0] + '" height="' + dim[1] + '"' : "") +
            ' loading="' + (eager ? "eager" : "lazy") + '" decoding="async"' +
            (eager ? ' fetchpriority="high"' : "") + '>' +
            '<div class="card-overlay">' +
                '<span>' + escapeHtml(badge) + '</span>' +
                '<strong>' + escapeHtml(project.title) + '</strong>' +
            '</div>' +
        '</div>' +

        '<div class="project-info">' +
            '<h3>' + escapeHtml(project.title) + '</h3>' +
            '<p class="project-desc">' + escapeHtml(project.description) + '</p>' +
            '<div class="project-footer">' +
                '<span class="project-category">' + escapeHtml(badge) + '</span>' +
                '<span class="photo-count">' + imageCount + ' صور</span>' +
            '</div>' +
        '</div>';


    card.onclick = function (event) {

        if (event.target.closest(".delete-project")) return;
        if (event.target.closest(".edit-project")) return;
        if (event.target.closest(".desc-toggle")) return;

        openGallery(project.id);

    };


    return card;

}


function pdUpdateIndexCounts() {
    document.querySelectorAll(".index-card").forEach(function (a) {
        var id = (a.getAttribute("href") || "").replace("#", "");
        var grid = document.getElementById("grid-" + id);
        if (!grid) return;
        var n = grid.querySelectorAll(".project-card").length;
        var p = a.querySelector("p");
        if (p) p.textContent = n + (n === 1 ? " مشروع" : " مشروع");
    });
}


function renderProjects() {

    pdAssetFix();

    const isAdmin = document.body.classList.contains("admin-mode");


    SECTIONS.forEach(function (section) {

        const grid = document.getElementById("grid-" + section.id);

        if (!grid) return;

        grid.innerHTML = "";


        const list =
            projects
                .map(function (p, i) { return { p: p, i: i }; })
                .filter(function (x) {
                    return section.cats.indexOf(x.p.category) !== -1;
                })
                .sort(function (a, b) {
                    var sa = (typeof a.p.score === "number") ? a.p.score : 0;
                    var sb = (typeof b.p.score === "number") ? b.p.score : 0;
                    if (sb !== sa) return sb - sa;
                    return (a.p.pos == null ? 100000 + a.i : a.p.pos) -
                           (b.p.pos == null ? 100000 + b.i : b.p.pos);
                })
                .map(function (x) { return x.p; });


        list.forEach(function (project, idx) {

            grid.appendChild(
                buildProjectCard(project, section, idx, isAdmin)
            );

        });


        if (isAdmin) {

            const addCard = document.createElement("div");

            addCard.className = "add-project-card";

            addCard.onclick = openProjectModal;

            addCard.innerHTML =
                '<div class="add-inner">' +
                    '<div class="add-icon">+</div>' +
                    '<strong>إضافة مشروع</strong>' +
                    '<div>إضافة مشروع جديد لهذا القسم</div>' +
                '</div>';

            grid.appendChild(addCard);

        }


    });


    pdUpdateIndexCounts();

}

/* =========================================================
   LOGIN
========================================================= */

function togglePassword() {

    const input =
        document.getElementById(
            "passwordInput"
        );

    const btn =
        document.getElementById(
            "pwToggle"
        );

    if (!input || !btn) return;

    const show =
        input.type === "password";

    input.type =
        show ? "text" : "password";

    btn.classList.toggle(
        "showing",
        show
    );

    btn.setAttribute(
        "aria-pressed",
        show ? "true" : "false"
    );

    btn.setAttribute(
        "aria-label",
        show
            ? "إخفاء كلمة المرور"
            : "إظهار كلمة المرور"
    );

    input.focus();

}


function openLogin() {

    document
        .getElementById("loginModal")
        .classList.add("active");

    document
        .getElementById("passwordInput")
        .focus();

}


async function login() {

    const password =
        document
            .getElementById(
                "passwordInput"
            )
            .value;

    const error =
        document.getElementById(
            "loginError"
        );


    if ((await sha256Hex(password)) === PASSWORD_HASH) {

        document.body.classList.add(
            "admin-mode"
        );

        document
            .getElementById("adminBar")
            .classList.add("active");

        closeModal("loginModal");

        window.__adminPw = password;

        document
            .getElementById("passwordInput")
            .value = "";

        error.style.display =
            "none";

        renderProjects();

        loadReviews();

        showToast(
            "تم تفعيل وضع التعديل"
        );

    }

    else {

        error.style.display =
            "block";

    }

}


function logout() {

    window.__adminPw = "";

    document.body.classList.remove(
        "admin-mode"
    );

    document
        .getElementById("adminBar")
        .classList.remove("active");

    renderProjects();

    loadReviews();

    showToast(
        "تم الخروج من وضع التعديل"
    );

}


/* =========================================================
   MODALS
========================================================= */

function closeModal(id) {

    document
        .getElementById(id)
        .classList.remove("active");

}


function openProjectModal() {

    if (
        !document.body.classList.contains(
            "admin-mode"
        )
    ) {

        openLogin();

        return;

    }


    document
        .getElementById("projectModal")
        .classList.add("active");

}


/* =========================================================
   IMAGE PREVIEW
========================================================= */

function previewImages(event) {

    const files =
        Array.from(
            event.target.files
        );

    const previewGrid =
        document.getElementById(
            "imagePreviewGrid"
        );


    previewGrid.innerHTML = "";


    files.forEach(file => {

        if (
            !file.type.startsWith(
                "image/"
            )
        ) {
            return;
        }


        const reader =
            new FileReader();


        reader.onload =
            function(e) {

                const item =
                    document.createElement(
                        "div"
                    );

                item.className =
                    "preview-item";

                item.innerHTML = `

                    <img
                        src="${e.target.result}"
                        alt="Preview"
                    >

                `;

                previewGrid.appendChild(
                    item
                );

            };


        reader.readAsDataURL(file);

    });

}


/* =========================================================
   SAFE FILE NAME
========================================================= */

function safeFileName(
    fileName
) {

    const extension =
        fileName.includes(".")
            ? fileName
                .split(".")
                .pop()
                .toLowerCase()
            : "jpg";


    return (
        Date.now() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2,10) +
        "." +
        extension
    );

}


/* =========================================================
   UPLOAD IMAGE TO SUPABASE STORAGE
========================================================= */

async function uploadImage(
    file,
    projectId
) {

    const fileName =
        safeFileName(
            file.name
        );


    const filePath =
        projectId +
        "/" +
        fileName;


    const {
        data,
        error
    } =
        await supabaseClient
            .storage
            .from(STORAGE_BUCKET)
            .upload(
                filePath,
                file,
                {
                    cacheControl:
                        "31536000",
                    contentType:
                        file.type,
                    upsert:
                        false
                }
            );


    if (error) {

        console.error(
            "Upload error:",
            error
        );

        throw error;

    }


    const {
        data:
            publicData
    } =
        supabaseClient
            .storage
            .from(STORAGE_BUCKET)
            .getPublicUrl(
                data.path
            );


    return {
        path:
            data.path,

        url:
            publicData.publicUrl
    };

}


/* =========================================================
   ADD PROJECT
========================================================= */

async function addProject() {

    if (
        !isSupabaseConfigured()
    ) {

        showToast(
            "أدخل بيانات Supabase أولاً."
        );

        return;

    }


    const category =
        document
            .getElementById(
                "projectCategory"
            )
            .value;


    const title =
        document
            .getElementById(
                "projectTitle"
            )
            .value
            .trim();


    const description =
        document
            .getElementById(
                "projectDescription"
            )
            .value
            .trim();


    const links =
        document
            .getElementById(
                "projectImageLinks"
            )
            .value
            .split(/\r?\n/)
            .map(s => s.trim())
            .filter(s =>
                /^https?:\/\//i.test(s)
            );


    if (!title) {

        showToast(
            "اكتب اسم المشروع أولاً."
        );

        return;

    }


    if (!description) {

        showToast(
            "اكتب وصف المشروع."
        );

        return;

    }


    if (!links.length) {

        showToast(
            "أضف رابط صورة مباشرًا واحدًا على الأقل (يبدأ بـ https)."
        );

        return;

    }


    const projectId =
        "project-" +
        Date.now() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2,8);


    const button =
        document.getElementById(
            "addProjectButton"
        );


    button.disabled =
        true;

    button.textContent =
        "جاري الحفظ...";


    showLoading(
        "جاري حفظ المشروع..."
    );


    try {

        const {
            error
        } =
            await supabaseClient.rpc(
                "add_project",
                {
                    pw: window.__adminPw || "",
                    p_id: projectId,
                    p_category: category,
                    p_title: title,
                    p_description: description,
                    p_images: links
                }
            );


        if (error) {

            throw error;

        }


        projects.unshift({

            id:
                projectId,

            category:
                category,

            title:
                title,

            description:
                description,

            images:
                links

        });


        renderProjects();

        closeModal(
            "projectModal"
        );

        resetProjectForm();


        showToast(
            `تم حفظ المشروع بنجاح (${links.length} صور).`
        );

    }

    catch (error) {

        console.error(
            "Add project error:",
            error
        );


        const amsg =
            ((error && error.message) || "") + "";


        if (amsg.includes("invalid_password")) {

            showToast(
                "كلمة المرور غير صحيحة. سجّل الدخول من جديد."
            );

        } else {

            showToast(
                "حدث خطأ أثناء حفظ المشروع. حاول مرة أخرى."
            );

        }

    }

    finally {

        button.disabled =
            false;

        button.textContent =
            "إضافة المشروع";

        hideLoading();

    }

}

/* =========================================================
   RESET FORM
========================================================= */

function resetProjectForm() {

    document
        .getElementById(
            "projectTitle"
        )
        .value = "";


    document
        .getElementById(
            "projectDescription"
        )
        .value = "";


    document
        .getElementById(
            "projectImageLinks"
        )
        .value = "";

}

/* =========================================================
   EDIT PROJECT
========================================================= */

let editState = {
    id: null,
    images: []
};


function openEdit(id) {

    if (
        !document.body.classList.contains(
            "admin-mode"
        )
    ) {

        return;

    }


    const project =
        projects.find(
            item =>
                item.id === id
        );


    if (!project) return;


    editState.id = id;

    editState.images =
        (project.images || []).slice();


    document
        .getElementById("editTitle")
        .value = project.title || "";


    document
        .getElementById("editDescription")
        .value = project.description || "";


    document
        .getElementById("editCategory")
        .value = project.category;


    document
        .getElementById("editPos")
        .value =
            project.pos == null
                ? ""
                : project.pos;


    document
        .getElementById("editNewLinks")
        .value = "";


    renderEditImages();


    document
        .getElementById("editModal")
        .classList.add("active");

}


function renderEditImages() {

    const grid =
        document.getElementById(
            "editImagesGrid"
        );

    grid.innerHTML = "";


    editState.images.forEach(
        (url, i) => {

            const cell =
                document.createElement("div");

            cell.className = "edit-thumb";

            cell.innerHTML = `

                <img
                    src="${url}"
                    alt="صورة ${i + 1}"
                >

                <div class="edit-thumb-num">
                    ${i + 1}
                </div>

                <div class="edit-thumb-actions">

                    <button
                        type="button"
                        title="تقديم"
                        onclick="moveEditImage(${i}, -1)"
                    >
                        ›
                    </button>

                    <button
                        type="button"
                        title="تأخير"
                        onclick="moveEditImage(${i}, 1)"
                    >
                        ‹
                    </button>

                    <button
                        type="button"
                        class="del"
                        title="حذف الصورة"
                        onclick="removeEditImage(${i})"
                    >
                        ×
                    </button>

                </div>

            `;

            grid.appendChild(cell);

        }
    );

}


function removeEditImage(i) {

    editState.images.splice(i, 1);

    renderEditImages();

}


function moveEditImage(i, d) {

    const j = i + d;

    if (
        j < 0 ||
        j >= editState.images.length
    ) {

        return;

    }


    const tmp = editState.images[i];

    editState.images[i] =
        editState.images[j];

    editState.images[j] = tmp;


    renderEditImages();

}


function addEditLinks() {

    const ta =
        document.getElementById(
            "editNewLinks"
        );


    const links =
        ta.value
            .split(/\r?\n/)
            .map(s => s.trim())
            .filter(s =>
                /^https?:\/\//i.test(s)
            );


    if (!links.length) {

        showToast(
            "أضف رابط صورة مباشرًا يبدأ بـ https"
        );

        return;

    }


    editState.images =
        editState.images.concat(links);

    ta.value = "";

    renderEditImages();

}


async function saveEdit() {

    if (!editState.id) return;


    const title =
        document
            .getElementById("editTitle")
            .value
            .trim();


    const description =
        document
            .getElementById("editDescription")
            .value
            .trim();


    const category =
        document
            .getElementById("editCategory")
            .value;


    const posRaw =
        document
            .getElementById("editPos")
            .value
            .trim();


    const pos =
        posRaw === ""
            ? null
            : parseInt(posRaw, 10);


    if (!title) {

        showToast(
            "اكتب اسم المشروع."
        );

        return;

    }


    if (!editState.images.length) {

        showToast(
            "أبقِ صورة واحدة على الأقل."
        );

        return;

    }


    const button =
        document.getElementById(
            "saveEditButton"
        );


    button.disabled = true;

    button.textContent =
        "جاري الحفظ...";


    showLoading(
        "جاري حفظ التعديلات..."
    );


    try {

        const {
            error
        } =
            await supabaseClient.rpc(
                "update_project",
                {
                    pw: window.__adminPw || "",
                    p_id: editState.id,
                    p_category: category,
                    p_title: title,
                    p_description: description,
                    p_images: editState.images,
                    p_pos: pos
                }
            );


        if (error) {

            throw error;

        }


        const updated = {

            id: editState.id,
            category: category,
            title: title,
            description: description,
            images:
                editState.images.slice(),
            pos: pos

        };


        const ix =
            projects.findIndex(
                p => p.id === editState.id
            );


        if (ix >= 0) {

            projects[ix] = updated;

        } else {

            projects.push(updated);

        }


        closeModal("editModal");

        renderProjects();

        showToast(
            "تم حفظ التعديلات بنجاح."
        );

    }

    catch (error) {

        console.error(
            "Edit project error:",
            error
        );


        const emsg =
            ((error && error.message) || "") + "";


        if (emsg.includes("invalid_password")) {

            showToast(
                "كلمة المرور غير صحيحة. سجّل الدخول من جديد."
            );

        } else {

            showToast(
                "حدث خطأ أثناء حفظ التعديلات."
            );

        }

    }

    finally {

        button.disabled = false;

        button.textContent =
            "حفظ التعديلات";

        hideLoading();

    }

}


/* =========================================================
   DELETE PROJECT
========================================================= */

async function deleteProject(id) {

    if (
        !document.body.classList.contains(
            "admin-mode"
        )
    ) {

        return;

    }


    const project =
        projects.find(
            item =>
                item.id === id
            );


    if (!project) return;


    const confirmed =
        confirm(
            `هل تريد حذف مشروع "${project.title}" بالكامل؟`
        );


    if (!confirmed) return;


    showLoading(
        "جاري حذف المشروع..."
    );


    try {

        const {
            error:
                dbError
        } =
            await supabaseClient.rpc(
                "delete_project",
                {
                    pw: window.__adminPw || "",
                    p_id: id
                }
            );


        if (dbError) {

            throw dbError;

        }


        projects =
            projects.filter(
                item =>
                    item.id !== id
            );


        renderProjects();

        showToast(
            "تم حذف المشروع بنجاح."
        );

    }

    catch (error) {

        console.error(
            "Delete project error:",
            error
        );


        const dmsg =
            ((error && error.message) || "") + "";


        if (dmsg.includes("invalid_password")) {

            showToast(
                "كلمة المرور غير صحيحة. سجّل الدخول من جديد."
            );

        } else {

            showToast(
                "حدث خطأ أثناء حذف المشروع."
            );

        }

    }

    finally {

        hideLoading();

    }

}

/* =========================================================
   EXTRACT STORAGE PATH
========================================================= */

function extractStoragePath(
    url
) {

    try {

        const marker =
            `/storage/v1/object/public/${STORAGE_BUCKET}/`;


        const index =
            url.indexOf(marker);


        if (
            index === -1
        ) {

            return null;

        }


        return decodeURIComponent(
            url.substring(
                index +
                marker.length
            )
        );

    }

    catch (
        error
    ) {

        return null;

    }

}


/* =========================================================
   GALLERY
========================================================= */

let currentGalleryProject =
    null;

let currentGalleryIndex =
    0;


function openGallery(
    projectId
) {

    pdAssetFix();

    const project =
        projects.find(
            item =>
                item.id === projectId
        );


    if (!project) return;


    if (
        !project.images ||
        !project.images.length
    ) {

        return;

    }


    currentGalleryProject =
        project;

    currentGalleryIndex =
        0;


    document
        .getElementById(
            "galleryModal"
        )
        .classList.add(
            "active"
        );


    document.body.style.overflow =
        "hidden";


    pdPushGalleryHistory();

    pdResetZoom();


    document
        .getElementById(
            "galleryTitle"
        )
        .textContent =
        project.title;

    document
        .getElementById(
            "galleryDescription"
        )
        .textContent =
        (project.description || "");


    document
        .getElementById(
            "galleryCategory"
        )
        .textContent =
        categories[
            project.category
        ].badge;


    renderGallery();

}


function pdThumbSrc(src) {
    try {
        var clean = String(src).split("?")[0].replace(/^\/+/, "");
        return "assets/thumbs/" + clean.replace(/\//g, "_") + ".thumb.webp";
    } catch (e) {
        return src;
    }
}


function renderGallery() {

    if (
        !currentGalleryProject
    ) {

        return;

    }


    const images =
        currentGalleryProject.images;


    const image =
        images[
            currentGalleryIndex
        ];


    const galleryImage =
        document.getElementById(
            "galleryImage"
        );


    galleryImage.src =
        image;


    galleryImage.alt =
        currentGalleryProject.title;


    pdResetZoom();


    document
        .getElementById(
            "galleryCounter"
        )
        .textContent =
        String(currentGalleryIndex + 1).padStart(2, "0") + " / " + String(images.length).padStart(2, "0");


    const thumbs =
        document.getElementById(
            "galleryThumbs"
        );


    thumbs.innerHTML = "";


    images.forEach(
        (src,index) => {

            const thumb =
                document.createElement(
                    "div"
                );


            thumb.className =
                "gallery-thumb" +
                (
                    index ===
                    currentGalleryIndex
                        ? " active"
                        : ""
                );


            thumb.onclick =
                () => {

                    currentGalleryIndex =
                        index;

                    renderGallery();

                };


            thumb.innerHTML = `

                <img
                    src="${pdThumbSrc(src)}"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onerror="this.onerror=null;this.src='${src}'"
                >

            `;


            thumbs.appendChild(
                thumb
            );

        }
    );

    const activeThumb =
        thumbs.querySelector(
            ".gallery-thumb.active"
        );

    if (activeThumb) {

        try {

            activeThumb.scrollIntoView({
                inline: "center",
                block: "nearest"
            });

        } catch (e) {}

    }

}


function nextImage() {

    if (
        !currentGalleryProject
    ) {

        return;

    }


    const length =
        currentGalleryProject
            .images.length;


    currentGalleryIndex =
        (
            currentGalleryIndex + 1
        ) % length;


    renderGallery();

}


function previousImage() {

    if (
        !currentGalleryProject
    ) {

        return;

    }


    const length =
        currentGalleryProject
            .images.length;


    currentGalleryIndex =
        (
            currentGalleryIndex -
            1 +
            length
        ) % length;


    renderGallery();

}


function closeGallery() {

    if (!pdGalleryActive()) {
        return;
    }


    const pdHadHistory =
        pdGalleryHistoryPushed;


    pdGalleryHistoryPushed =
        false;


    pdHideGallery();


    if (pdHadHistory) {

        try {

            history.back();

        } catch (error) {}

    }

}


function pdHideGallery() {

    document
        .getElementById(
            "galleryModal"
        )
        .classList.remove(
            "active"
        );


    document.body.style.overflow =
        "";


    currentGalleryProject =
        null;


    pdResetZoom();

}


/* =========================================================
   KEYBOARD
========================================================= */

document.addEventListener(
    "keydown",
    function(event) {

        const gallery =
            document.getElementById(
                "galleryModal"
            );


        if (
            !gallery.classList.contains(
                "active"
            )
        ) {

            return;

        }


        if (
            event.key ===
            "ArrowLeft"
        ) {

            nextImage();

        }


        if (
            event.key ===
            "ArrowRight"
        ) {

            previousImage();

        }


        if (
            event.key ===
            "Escape"
        ) {

            closeGallery();

        }

    }
);


/* =========================================================
   CLOSE MODALS
========================================================= */

document
    .querySelectorAll(".modal")
    .forEach(
        modal => {

            modal.addEventListener(
                "click",
                function(event) {

                    if (
                        event.target ===
                        modal
                    ) {

                        modal.classList.remove(
                            "active"
                        );

                    }

                }
            );

        }
    );


/* =========================================================
   TOAST
========================================================= */

let toastTimer;


function showToast(
    message
) {

    const toast =
        document.getElementById(
            "toast"
        );


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            3500
        );

}


/* =========================================================
   YEAR
========================================================= */

document
    .getElementById(
        "year"
    )
    .textContent =
    new Date()
        .getFullYear();


/* =========================================================
   SMOOTH SCROLL
========================================================= */

document
    .querySelectorAll(
        'a[href^="#"]'
    )
    .forEach(
        link => {

            link.addEventListener(
                "click",
                function(event) {

                    const target =
                        document.querySelector(
                            this.getAttribute(
                                "href"
                            )
                        );


                    if (!target) return;


                    event.preventDefault();


                    const headerHeight =
                        82;


                    const position =
                        target
                            .getBoundingClientRect()
                            .top +
                        window.scrollY -
                        headerHeight;


                    window.scrollTo({

                        top:
                            position,

                        behavior:
                            "smooth"

                    });

                }
            );

        }
    );


/* =========================================================
   INITIALIZATION
========================================================= */

/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* السنة في الفوتر */

    const yearEl = document.getElementById("year");

    if (yearEl) yearEl.textContent = new Date().getFullYear();


    /* المشاريع المدمجة تترسم فورًا — من غير شاشة سودة */

    projects = STATIC_PROJECTS.slice();

    renderProjects();


    /* قاعدة البيانات بتيجي بعد كده وبتدمج نفسها */

    loadSupabaseLib(function () {

        initSupabaseClient();

        loadProjects();

        loadReviews();

    });


    /* باب خفي للوحة التحكم (في الفوتر) + ?admin=1 */

    const adminEntry = document.getElementById("adminEntry");

    if (adminEntry) {

        adminEntry.addEventListener("click", function (e) {

            e.preventDefault();

            openLogin();

        });

    }

    if (new URLSearchParams(location.search).get("admin") === "1") {

        openLogin();

    }


    /* رابط مباشر لمشروع: /trial/#p=static-k1 */

    if (location.hash.indexOf("#p=") === 0) {

        const id = location.hash.slice(3);

        setTimeout(function () { openGallery(id); }, 300);

    }


    /* كاش طويل للصور والخطوط بعد أول زيارة */

    if ("serviceWorker" in navigator && location.protocol === "https:") {

        window.addEventListener("load", function () {

            navigator.serviceWorker.register("sw.js", { scope: "./" })
                .catch(function () { /* مش مشكلة لو المتصفح رفض */ });

        });

    }

});

/* =========================================================
   CLIENT REVIEWS
========================================================= */

const REVIEWS_TABLE = "reviews";

let reviewRating = 5;

let reviewFormShownAt = Date.now();


function starString(n) {

    n = Math.max(0, Math.min(5, Number(n) || 0));

    return "★".repeat(n) + "☆".repeat(5 - n);

}


const REVIEW_ROLE_FIX = {

    /* السطر ده كان بيسرد مدن بدل الصفة — اتظبط من نص الرأي نفسه */

    "84036149-747a-4767-b903-772fa144da94":
        "مؤسس شركة Lakshuri Decor – لاكشوري ديكور"

};


function renderReviewCard(r) {

    const name = escapeHtml(r.name || "عميل");

    const initial = escapeHtml(
        String(r.name || "ع").trim().charAt(0) || "ع"
    );

    const hidden = r.visible === false;

    const id = escapeHtml(r.id || "");

    const role =
        REVIEW_ROLE_FIX[r.id] || r.role || "";

    const body = String(r.body || "");

    const isAdmin =
        document.body.classList.contains("admin-mode");


    return (
        '<article class="review-card' +
        (hidden ? " is-hidden-review" : "") +
        '">' +
            (hidden
                ? '<span class="review-badge">بانتظار المراجعة</span>'
                : "") +
            '<div class="review-stars" dir="ltr">' +
                starString(r.rating) +
            "</div>" +
            '<p class="review-text">' +
                escapeHtml(body) +
            "</p>" +
            '<div class="review-person">' +
                '<div class="review-avatar">' + initial + "</div>" +
                "<div>" +
                    '<div class="review-name">' + name + "</div>" +
                    (role
                        ? '<div class="review-role">' +
                          escapeHtml(role) + "</div>"
                        : "") +
                "</div>" +
            "</div>" +
            (isAdmin
                ? '<div class="review-admin-actions">' +
                    '<button type="button" class="btn" ' +
                        'onclick="setReviewVisible(\'' + id + '\',' +
                        (hidden ? "true" : "false") + ')">' +
                        (hidden ? "إظهار" : "إخفاء") +
                    "</button>" +
                    '<button type="button" class="btn" ' +
                        'onclick="deleteReview(\'' + id + '\')">' +
                        "حذف" +
                    "</button>" +
                  "</div>"
                : "") +
        "</article>"
    );

}

function renderReviews(list) {

    const grid = document.getElementById("reviewsGrid");

    if (!grid) return;

    if (!list || !list.length) {

        grid.innerHTML =
            '<div class="review-empty">' +
            "لسه مفيش آراء منشورة. كن أول واحد يكتب رأيه." +
            "</div>";

        return;

    }

    grid.innerHTML = list.map(renderReviewCard).join("");


}

async function reviewsAdmin(action, id, visible) {

    if (!supabaseClient || !window.__adminPw) return null;

    try {

        const { data, error } =
            await supabaseClient.rpc(
                "reviews_admin",
                {
                    p_pass: window.__adminPw,
                    p_action: action,
                    p_id: id || null,
                    p_visible:
                        (typeof visible === "boolean")
                            ? visible
                            : null
                }
            );

        if (error) throw error;

        return Array.isArray(data) ? data : [];

    } catch (e) {

        console.warn("Reviews admin error:", e);

        showToast("مش عارف أنفذ العملية، جرب تاني.");

        return null;

    }

}


async function loadReviews() {

    const grid = document.getElementById("reviewsGrid");

    if (!grid) return;

    if (!isSupabaseConfigured() || !supabaseClient) {

        renderReviews([]);

        return;

    }

    const isAdmin =
        document.body.classList.contains("admin-mode") &&
        !!window.__adminPw;

    if (isAdmin) {

        const rows = await reviewsAdmin("list");

        if (rows) renderReviews(rows);

        return;

    }

    try {

        const { data, error } =
            await supabaseClient
                .from(REVIEWS_TABLE)
                .select("id,name,role,rating,body,created_at")
                .order("created_at", { ascending: false })
                .limit(30);

        if (error) throw error;

        renderReviews(data || []);

    } catch (e) {

        console.warn("Reviews load error:", e);

        renderReviews([]);

    }

}


function setRating(value) {

    reviewRating = Math.max(1, Math.min(5, Number(value) || 5));

    document
        .querySelectorAll("#ratingInput button")
        .forEach(function (btn, i) {

            btn.classList.toggle("on", i < reviewRating);

        });

}


async function setReviewVisible(id, visible) {

    const rows = await reviewsAdmin("set", id, visible);

    if (rows) {

        renderReviews(rows);

        showToast(visible ? "تم نشر الرأي" : "تم إخفاء الرأي");

    }

}


async function deleteReview(id) {

    if (!window.confirm("متأكد إنك عايز تحذف الرأي ده؟")) return;

    const rows = await reviewsAdmin("delete", id, null);

    if (rows) {

        renderReviews(rows);

        showToast("تم حذف الرأي");

    }

}


async function submitReview(event) {

    event.preventDefault();

    const msg = document.getElementById("reviewMsg");

    const btn = document.getElementById("reviewSubmit");

    const nameEl = document.getElementById("reviewName");

    const roleEl = document.getElementById("reviewRole");

    const bodyEl = document.getElementById("reviewBody");

    const honey = document.getElementById("reviewWebsite");

    function fail(text) {

        msg.textContent = text;

        msg.classList.add("error");

    }

    msg.classList.remove("error");

    msg.textContent = "";

    /* spam trap: bots fill the hidden field */

    if (honey && honey.value.trim() !== "") return;

    /* spam trap: submitted too fast */

    if (Date.now() - reviewFormShownAt < 4000) {

        return fail("استنى لحظة وحاول تاني.");

    }

    const name = (nameEl.value || "").trim();

    const role = (roleEl.value || "").trim();

    const body = (bodyEl.value || "").trim();

    if (name.length < 2) return fail("اكتب اسمك الأول.");

    if (body.length < 5) return fail("اكتب رأيك في كام كلمة.");

    if (!supabaseClient) {

        return fail("الإرسال مش متاح دلوقتي، جرب تاني بعد شوية.");

    }

    try {

        const last = Number(
            localStorage.getItem("pd_review_last") || 0
        );

        if (last && Date.now() - last < 600000) {

            return fail(
                "إنت بعت رأي قريب. استنى شوية قبل ما تبعت تاني."
            );

        }

    } catch (e) {}


    btn.disabled = true;

    const originalLabel = btn.textContent;

    btn.textContent = "جاري الإرسال...";


    try {

        const { error } =
            await supabaseClient
                .from(REVIEWS_TABLE)
                .insert({
                    name: name,
                    role: role || null,
                    rating: reviewRating,
                    body: body,
                    visible: false
                });

        if (error) throw error;

        try {

            localStorage.setItem(
                "pd_review_last",
                String(Date.now())
            );

        } catch (e) {}

        event.target.reset();

        setRating(5);

        msg.classList.remove("error");

        msg.textContent =
            "تم إرسال رأيك، وهينشر بعد المراجعة. شكراً!";

    } catch (e) {

        console.warn("Review submit error:", e);

        fail("مش عارف أبعت رأيك دلوقتي. جرب تاني.");

    } finally {

        btn.disabled = false;

        btn.textContent = originalLabel;

    }

}


document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("reviewForm");

    if (form) form.addEventListener("submit", submitReview);

    setRating(5);

    reviewFormShownAt = Date.now();

    loadReviews();

});


/* =========================================================
   MOTION — one vocabulary for the whole page
   one easing, one duration, reveal once, nothing that loops
========================================================= */

(function () {

    var reduce =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- loader: PD mark, one gold line, under a second ---------- */

    var loader = document.getElementById("pdLoader");

    function dropLoader() {
        if (!loader) return;
        loader.classList.add("is-done");
        setTimeout(function () {
            if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
        }, 320);
        loader = null;
    }

    if (loader) {
        if (reduce) {
            dropLoader();
        } else {
            setTimeout(dropLoader, 850);
            window.addEventListener("load", function () { setTimeout(dropLoader, 120); });
        }
    }

    /* ---------- reveal once as things enter ---------- */

    if (!reduce && "IntersectionObserver" in window) {

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });

        function watch(el) {
            if (!el || el.__pdWatch) return;
            el.__pdWatch = true;
            el.setAttribute("data-reveal", "");
            io.observe(el);
        }

        function watchAll() {
            document.querySelectorAll(".section-header, .hero-content, .hero-still, .stats-band, .service-card, .contact-box, .review-card, .integrated-strip figure").forEach(watch);
            document.querySelectorAll(".projects-grid").forEach(function (grid) {
                grid.querySelectorAll(".project-card").forEach(watch);
                if (grid.__pdWatched) return;
                grid.__pdWatched = true;
                new MutationObserver(function (muts) {
                    muts.forEach(function (m) {
                        m.addedNodes.forEach(function (n) {
                            if (n.nodeType === 1 && n.classList.contains("project-card")) watch(n);
                        });
                    });
                }).observe(grid, { childList: true });
            });
        }

        document.addEventListener("DOMContentLoaded", watchAll);
        window.addEventListener("load", watchAll);

    }

    /* ---------- parallax inside project images: felt, not noticed ---------- */

    if (!reduce) {

        var imgs = [];
        var ticking = false;

        function collect() {
            imgs = Array.prototype.slice.call(document.querySelectorAll(".project-image img"));
        }

        function frame() {
            ticking = false;
            var vh = window.innerHeight || 800;
            for (var i = 0; i < imgs.length; i++) {
                var im = imgs[i];
                var r = im.getBoundingClientRect();
                if (r.bottom < -80 || r.top > vh + 80) continue;
                var centre = r.top + r.height / 2;
                var t = (centre - vh / 2) / vh;
                if (t > 1) t = 1;
                if (t < -1) t = -1;
                im.style.transform = "scale(1.07) translate3d(0," + (t * -7).toFixed(2) + "px,0)";
            }
        }

        function onScroll() {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(frame);
        }

        document.addEventListener("DOMContentLoaded", function () { collect(); onScroll(); });
        window.addEventListener("load", function () { collect(); onScroll(); });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
    }

    /* ---------- stats count once ---------- */

    (function () {

        var nums = document.querySelectorAll("[data-count]");
        if (!nums.length) return;

        function run(el) {
            var target = parseInt(el.getAttribute("data-count"), 10) || 0;
            if (reduce) { el.textContent = target; return; }
            var start = null;
            function step(ts) {
                if (!start) start = ts;
                var p = Math.min(1, (ts - start) / 900);
                el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
                if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        }

        if (!("IntersectionObserver" in window)) {
            nums.forEach(run);
            return;
        }

        var so = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                run(e.target);
                so.unobserve(e.target);
            });
        }, { threshold: 0.6 });

        nums.forEach(function (n) { so.observe(n); });

    })();

    /* ---------- hero: three stills, one slow crossfade ---------- */

    (function () {

        var slides = document.querySelectorAll(".hero-slide");
        var counter = document.getElementById("heroCounter");
        var caption = document.querySelector(".hero-caption");

        if (!slides.length || slides.length < 2) return;

        if (window.__pdHeroRotation) return;
        window.__pdHeroRotation = true;

        var captions = ["مكتب إداري — جدة", "غرفة نوم رئيسية", "واجهة عمارة سكنية"];
        var i = 0;

        if (reduce) return;

        setInterval(function () {

            slides[i].classList.remove("is-active");
            i = (i + 1) % slides.length;
            var s = slides[i];
            /* restart the ken burns */
            s.classList.remove("is-active");
            void s.offsetWidth;
            s.classList.add("is-active");

            if (counter) {
                counter.textContent =
                    String(i + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
            }
            if (caption && captions[i]) caption.textContent = captions[i];

        }, 7000);

    })();

    /* ---------- hero video slot: drop a file in and it plays, no rebuild ---------- */

    (function () {

        var video = document.getElementById("heroVideo");
        if (!video) return;

        var src = video.getAttribute("data-src");

        if (!src) return;

        var source = document.createElement("source");
        source.src = src;
        source.type = src.indexOf(".webm") > -1 ? "video/webm" : "video/mp4";
        video.appendChild(source);
        video.hidden = false;
        video.play().catch(function () { video.hidden = true; });

        var still = document.querySelector(".hero-still img");
        if (still) still.classList.add("is-behind-video");

    })();

})();


/* =========================================================
   GALLERY — BACK BUTTON + IMAGE ZOOM
========================================================= */

let pdGalleryHistoryPushed = false;


function pdGalleryActive() {

    return document
        .getElementById(
            "galleryModal"
        )
        .classList.contains(
            "active"
        );

}


function pdGalleryImageEl() {

    return document.getElementById(
        "galleryImage"
    );

}


function pdGalleryMainEl() {

    return document.querySelector(
        "#galleryModal .gallery-main"
    );

}


function pdPushGalleryHistory() {

    if (pdGalleryHistoryPushed) {
        return;
    }


    try {

        history.pushState(
            { pdGallery: true },
            "",
            location.href
        );

        pdGalleryHistoryPushed =
            true;

    } catch (error) {

        pdGalleryHistoryPushed =
            false;

    }

}


window.addEventListener(
    "popstate",
    function() {

        if (!pdGalleryHistoryPushed) {
            return;
        }


        pdGalleryHistoryPushed =
            false;


        pdHideGallery();

    }
);


/* =========================================================
   IMAGE ZOOM
========================================================= */

const PD_ZOOM_MAX = 6;

let pdZoomScale = 1;
let pdZoomTx = 0;
let pdZoomTy = 0;

let pdPinchStartDist = 0;
let pdPinchStartScale = 1;
let pdPinchStartTx = 0;
let pdPinchStartTy = 0;

let pdPanStartX = 0;
let pdPanStartY = 0;
let pdPanStartTx = 0;
let pdPanStartTy = 0;

let pdDragging = false;

let pdLastTapTime = 0;
let pdLastTapX = 0;
let pdLastTapY = 0;

let pdTouchMoved = false;

let pdLastTouchDoubleTap = 0;


function pdApplyZoom() {

    const img =
        pdGalleryImageEl();


    if (!img) {
        return;
    }


    img.style.transform =
        "translate3d(" +
        pdZoomTx +
        "px," +
        pdZoomTy +
        "px,0) scale(" +
        pdZoomScale +
        ")";


    img.classList.toggle(
        "pd-zoomed",
        pdZoomScale > 1.01
    );

}


function pdClampZoom() {

    const img =
        pdGalleryImageEl();

    const main =
        pdGalleryMainEl();


    if (!img || !main) {
        return;
    }


    const baseW =
        img.offsetWidth || 0;

    const baseH =
        img.offsetHeight || 0;


    const maxTx =
        Math.max(
            0,
            (
                baseW *
                pdZoomScale -
                main.clientWidth
            ) / 2
        );

    const maxTy =
        Math.max(
            0,
            (
                baseH *
                pdZoomScale -
                main.clientHeight
            ) / 2
        );


    pdZoomTx =
        Math.min(
            maxTx,
            Math.max(
                -maxTx,
                pdZoomTx
            )
        );

    pdZoomTy =
        Math.min(
            maxTy,
            Math.max(
                -maxTy,
                pdZoomTy
            )
        );

}


function pdResetZoom() {

    pdZoomScale = 1;
    pdZoomTx = 0;
    pdZoomTy = 0;
    pdDragging = false;


    const main =
        pdGalleryMainEl();


    if (main) {
        main.classList.remove(
            "pd-grabbing"
        );
    }


    pdApplyZoom();

}


function pdZoomAt(
    newScale,
    clientX,
    clientY
) {

    const main =
        pdGalleryMainEl();


    if (!main) {
        return;
    }


    newScale =
        Math.min(
            PD_ZOOM_MAX,
            Math.max(
                1,
                newScale
            )
        );


    const rect =
        main.getBoundingClientRect();

    const cx =
        rect.left +
        rect.width / 2;

    const cy =
        rect.top +
        rect.height / 2;

    const px =
        (
            typeof clientX ===
            "number"
        )
            ? clientX
            : cx;

    const py =
        (
            typeof clientY ===
            "number"
        )
            ? clientY
            : cy;


    const ratio =
        newScale /
        pdZoomScale;


    pdZoomTx =
        px - cx -
        (
            px - cx -
            pdZoomTx
        ) * ratio;

    pdZoomTy =
        py - cy -
        (
            py - cy -
            pdZoomTy
        ) * ratio;


    pdZoomScale =
        newScale;


    if (pdZoomScale <= 1.001) {

        pdZoomScale = 1;
        pdZoomTx = 0;
        pdZoomTy = 0;

    } else {

        pdClampZoom();

    }


    pdApplyZoom();

}


function pdToggleZoom(
    clientX,
    clientY
) {

    if (pdZoomScale > 1.01) {

        pdResetZoom();

    } else {

        pdZoomAt(
            2.4,
            clientX,
            clientY
        );

    }

}


function pdInGalleryMain(target) {

    const main =
        pdGalleryMainEl();


    return !!(
        main &&
        target &&
        main.contains(target)
    );

}


/* WHEEL — DESKTOP ZOOM */

document.addEventListener(
    "wheel",
    function(event) {

        if (!pdGalleryActive()) {
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(
                ".gallery-bottom"
            )
        ) {
            return;
        }


        event.preventDefault();


        const factor =
            Math.exp(
                -event.deltaY *
                0.0018
            );


        pdZoomAt(
            pdZoomScale * factor,
            event.clientX,
            event.clientY
        );

    },
    { passive: false }
);


/* TOUCH — PINCH ZOOM + PAN */

function pdTouchDistance(
    touches
) {

    const dx =
        touches[0].clientX -
        touches[1].clientX;

    const dy =
        touches[0].clientY -
        touches[1].clientY;


    return Math.sqrt(
        dx * dx + dy * dy
    ) || 1;

}


document.addEventListener(
    "touchstart",
    function(event) {

        if (!pdGalleryActive()) {
            return;
        }


        if (
            !pdInGalleryMain(
                event.target
            )
        ) {
            return;
        }


        if (event.touches.length === 2) {

            pdTouchMoved = true;

            pdPinchStartDist =
                pdTouchDistance(
                    event.touches
                );

            pdPinchStartScale =
                pdZoomScale;

            pdPinchStartTx =
                pdZoomTx;

            pdPinchStartTy =
                pdZoomTy;

        } else if (
            event.touches.length === 1
        ) {

            pdTouchMoved = false;

            pdPanStartX =
                event.touches[0].clientX;

            pdPanStartY =
                event.touches[0].clientY;

            pdPanStartTx =
                pdZoomTx;

            pdPanStartTy =
                pdZoomTy;

        }

    },
    { passive: true }
);


document.addEventListener(
    "touchmove",
    function(event) {

        if (!pdGalleryActive()) {
            return;
        }


        if (
            !pdInGalleryMain(
                event.target
            )
        ) {
            return;
        }


        if (event.touches.length === 2) {

            event.preventDefault();


            const dist =
                pdTouchDistance(
                    event.touches
                );

            const midX =
                (
                    event.touches[0].clientX +
                    event.touches[1].clientX
                ) / 2;

            const midY =
                (
                    event.touches[0].clientY +
                    event.touches[1].clientY
                ) / 2;


            pdZoomScale =
                pdPinchStartScale;

            pdZoomTx =
                pdPinchStartTx;

            pdZoomTy =
                pdPinchStartTy;


            pdZoomAt(
                pdPinchStartScale *
                (
                    dist /
                    pdPinchStartDist
                ),
                midX,
                midY
            );

        } else if (
            event.touches.length === 1 &&
            pdZoomScale > 1
        ) {

            event.preventDefault();


            const dx =
                event.touches[0].clientX -
                pdPanStartX;

            const dy =
                event.touches[0].clientY -
                pdPanStartY;


            if (
                Math.abs(dx) > 4 ||
                Math.abs(dy) > 4
            ) {

                pdTouchMoved = true;

            }


            pdZoomTx =
                pdPanStartTx + dx;

            pdZoomTy =
                pdPanStartTy + dy;


            pdClampZoom();

            pdApplyZoom();

        }

    },
    { passive: false }
);


document.addEventListener(
    "touchend",
    function(event) {

        if (!pdGalleryActive()) {
            return;
        }


        if (event.touches.length === 0) {

            if (
                !pdTouchMoved &&
                event.changedTouches.length === 1
            ) {

                const touch =
                    event.changedTouches[0];

                const now =
                    Date.now();


                if (
                    now -
                    pdLastTapTime <
                    320 &&
                    Math.abs(
                        touch.clientX -
                        pdLastTapX
                    ) < 30 &&
                    Math.abs(
                        touch.clientY -
                        pdLastTapY
                    ) < 30
                ) {

                    pdLastTapTime = 0;

                    pdLastTouchDoubleTap =
                        Date.now();

                    pdToggleZoom(
                        touch.clientX,
                        touch.clientY
                    );

                } else {

                    pdLastTapTime =
                        now;

                    pdLastTapX =
                        touch.clientX;

                    pdLastTapY =
                        touch.clientY;

                }

            }


            if (pdZoomScale <= 1.01) {

                pdResetZoom();

            }

        } else if (
            event.touches.length === 1
        ) {

            pdPanStartX =
                event.touches[0].clientX;

            pdPanStartY =
                event.touches[0].clientY;

            pdPanStartTx =
                pdZoomTx;

            pdPanStartTy =
                pdZoomTy;

        }

    },
    { passive: true }
);


/* MOUSE — DRAG PAN WHEN ZOOMED */

document.addEventListener(
    "mousedown",
    function(event) {

        if (!pdGalleryActive()) {
            return;
        }


        if (event.button !== 0) {
            return;
        }


        if (
            !pdInGalleryMain(
                event.target
            )
        ) {
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(
                "button"
            )
        ) {
            return;
        }


        if (pdZoomScale <= 1) {
            return;
        }


        event.preventDefault();


        pdDragging = true;

        pdPanStartX =
            event.clientX;

        pdPanStartY =
            event.clientY;

        pdPanStartTx =
            pdZoomTx;

        pdPanStartTy =
            pdZoomTy;


        const main =
            pdGalleryMainEl();


        if (main) {
            main.classList.add(
                "pd-grabbing"
            );
        }

    }
);


document.addEventListener(
    "mousemove",
    function(event) {

        if (!pdDragging) {
            return;
        }


        pdZoomTx =
            pdPanStartTx +
            (
                event.clientX -
                pdPanStartX
            );

        pdZoomTy =
            pdPanStartTy +
            (
                event.clientY -
                pdPanStartY
            );


        pdClampZoom();

        pdApplyZoom();

    }
);


document.addEventListener(
    "mouseup",
    function() {

        if (!pdDragging) {
            return;
        }


        pdDragging = false;


        const main =
            pdGalleryMainEl();


        if (main) {
            main.classList.remove(
                "pd-grabbing"
            );
        }

    }
);


/* DOUBLE CLICK — RESET / ZOOM IN */

document.addEventListener(
    "dblclick",
    function(event) {

        if (!pdGalleryActive()) {
            return;
        }


        if (
            !pdInGalleryMain(
                event.target
            )
        ) {
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(
                "button"
            )
        ) {
            return;
        }


        if (
            Date.now() -
            pdLastTouchDoubleTap <
            700
        ) {
            return;
        }


        event.preventDefault();


        pdToggleZoom(
            event.clientX,
            event.clientY
        );

    }
);


/* KEEP ZOOM IN BOUNDS ON RESIZE */

window.addEventListener(
    "resize",
    function() {

        if (!pdGalleryActive()) {
            return;
        }


        if (pdZoomScale > 1) {

            pdClampZoom();

            pdApplyZoom();

        }

    }
);




/* فتح صورة معينة من مشروع معين (بلوك المشروع المتكامل) */

function pdOpenStage(projectId, index) {

    openGallery(projectId);

    if (typeof index === "number") {

        currentGalleryIndex = index;

        renderGallery();

    }

}

