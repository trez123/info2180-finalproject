const $ = (s, r = document) => r.querySelector(s);
const content = $("#content");
const shell = $("#shell");
const sidebar = $("#sidebar");
let me = null;
let filter = "all";

function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

async function api(url, data) {
  const opts = data ? { method: "POST", body: new URLSearchParams(data) } : {};
  const res = await fetch("api/" + url, opts);
  let json = {};
  try {
    json = await res.json();
  } catch (e) {
    json = { error: "Unexpected server response." };
  }
  if (res.status === 401 && url !== "login.php") {
    me = null;
    showLogin();
    throw new Error("login");
  }
  json._ok = res.ok;
  if (json.errors) json.error = json.errors.join(" ");
  return json;
}

function fmtDate(s, withTime) {
  if (!s) return "";
  const d = new Date(s.replace(" ", "T"));
  if (isNaN(d)) return s;
  let out = d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  if (withTime) {
    let h = d.getHours(),
      m = d.getMinutes();
    const ap = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    out += " at " + h + (m ? ":" + String(m).padStart(2, "0") : "") + ap;
  }
  return out;
}

function msg(el, text, type) {
  el.className = "msg " + type;
  el.textContent = text;
  el.hidden = false;
}

function setActive(name) {
  document
    .querySelectorAll("[data-nav]")
    .forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
}

function chrome() {
  const loggedIn = !!me;
  sidebar.hidden = !loggedIn;
  shell.classList.toggle("logged-out", !loggedIn);
  $("#nav-users").hidden = !(me && me.role === "Admin");
}

function showLogin() {
  chrome();
  content.innerHTML = `
    <div class="login">
      <form id="login-form" class="card" novalidate>
        <h2>Login</h2>
        <div id="msg" class="msg" hidden></div>
        <div><label for="email">Email address</label>
          <input id="email" name="email" type="email" required></div>
        <div><label for="password">Password</label>
          <input id="password" name="password" type="password" required></div>
        <button class="btn" type="submit">Login</button>
      </form>
    </div>`;
}

async function showDashboard() {
  setActive("home");
  chrome();
  content.innerHTML = `
    <div class="page-head"><h1>Dashboard</h1>
      <button class="btn" data-go="new-contact">+ Add Contact</button></div>
    <div class="card table-card">
      <div class="filters"><span>Filter By:</span>
        ${[
          ["all", "All"],
          ["sales", "Sales Leads"],
          ["support", "Support"],
          ["mine", "Assigned to me"],
        ]
          .map(
            ([k, l]) =>
              `<button data-filter="${k}" class="${k === filter ? "active" : ""}">${l}</button>`,
          )
          .join("")}
      </div>
      <div id="list">Loading…</div>
    </div>`;
  loadContacts();
}

async function loadContacts() {
  const r = await api("contacts_list.php?filter=" + encodeURIComponent(filter));
  const box = $("#list");
  if (!box) return;
  if (!r._ok) {
    box.innerHTML = `<div class="msg error">${esc(r.error)}</div>`;
    return;
  }
  if (!r.contacts.length) {
    box.innerHTML = "<p>No contacts found.</p>";
    return;
  }
  box.innerHTML = `<table class="t"><thead><tr>
      <th>Name</th><th>Email</th><th>Company</th><th>Type</th><th><span class="sr-only">View</span></th>
    </tr></thead><tbody>${r.contacts
      .map(
        (c) => `<tr>
      <td><strong>${esc(c.title)} ${esc(c.firstname)} ${esc(c.lastname)}</strong></td>
      <td>${esc(c.email)}</td><td>${esc(c.company)}</td>
      <td><span class="badge ${c.type === "Sales Lead" ? "sales" : "support"}">${esc(c.type).toUpperCase()}</span></td>
      <td><a href="#" data-contact="${Number(c.id)}">View</a></td></tr>`,
      )
      .join("")}
    </tbody></table>`;
}

async function showNewContact() {
  setActive("new-contact");
  chrome();
  const u = await api("users_options.php");
  const opts = (u.users || [])
    .map(
      (x) =>
        `<option value="${Number(x.id)}">${esc(x.firstname)} ${esc(x.lastname)}</option>`,
    )
    .join("");
  content.innerHTML = `
    <div class="page-head"><h1>New Contact</h1></div>
    <form id="contact-form" class="card" novalidate>
      <div id="msg" class="msg" hidden></div>
      <div class="field narrow"><label for="title">Title</label>
        <select id="title" name="title">${["Mr", "Mrs", "Ms", "Dr", "Prof"].map((t) => `<option>${t}</option>`).join("")}</select></div>
      <div class="row">
        <div class="field"><label for="firstname">First Name</label><input id="firstname" name="firstname" required></div>
        <div class="field"><label for="lastname">Last Name</label><input id="lastname" name="lastname" required></div>
      </div>
      <div class="row">
        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required></div>
        <div class="field"><label for="telephone">Telephone</label><input id="telephone" name="telephone"></div>
      </div>
      <div class="row">
        <div class="field"><label for="company">Company</label><input id="company" name="company"></div>
        <div class="field"><label for="type">Type</label>
          <select id="type" name="type"><option>Sales Lead</option><option>Support</option></select></div>
      </div>
      <div class="field half"><label for="assigned_to">Assigned To</label>
        <select id="assigned_to" name="assigned_to">${opts}</select></div>
      <button class="btn" type="submit">Save</button>
    </form>`;
}

function showNewUser() {
  setActive("users");
  chrome();
  content.innerHTML = `
    <div class="page-head"><h1>New User</h1></div>
    <form id="user-form" class="card" novalidate>
      <div id="msg" class="msg" hidden></div>
      <div class="row">
        <div class="field"><label for="firstname">First Name</label><input id="firstname" name="firstname" required></div>
        <div class="field"><label for="lastname">Last Name</label><input id="lastname" name="lastname" required></div>
      </div>
      <div class="row">
        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required></div>
        <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required></div>
      </div>
      <div class="field half"><label for="role">Role</label>
        <select id="role" name="role"><option>Member</option><option>Admin</option></select></div>
      <button class="btn" type="submit">Save</button>
    </form>`;
}

async function showUsers() {
  setActive("users");
  chrome();
  content.innerHTML = `
    <div class="page-head"><h1>Users</h1><button class="btn" data-go="new-user">+ Add User</button></div>
    <div class="card table-card"><div id="list">Loading…</div></div>`;
  const r = await api("users_list.php");
  const box = $("#list");
  if (!r._ok) {
    box.innerHTML = `<div class="msg error">${esc(r.error)}</div>`;
    return;
  }
  box.innerHTML = `<table class="t"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Created</th></tr></thead><tbody>
    ${r.users
      .map(
        (
          u,
        ) => `<tr><td><strong>${esc(u.firstname)} ${esc(u.lastname)}</strong></td>
      <td>${esc(u.email)}</td><td>${esc(u.role)}</td><td>${esc(fmtDate(u.created_at, true))}</td></tr>`,
      )
      .join("")}
    </tbody></table>`;
}

async function showContact(id) {
  setActive("home");
  chrome();
  const r = await api("contact_get.php?id=" + encodeURIComponent(id));
  if (!r._ok) {
    content.innerHTML = `<div class="msg error">${esc(r.error)}</div>`;
    return;
  }
  const c = r.contact;
  const initials = (c.firstname[0] || "") + (c.lastname[0] || "");
  const other = c.type === "Sales Lead" ? "Support" : "Sales Lead";
  content.innerHTML = `
    <div class="contact-head">
      <div class="avatar">${esc(initials)}</div>
      <div><h1>${esc(c.title)} ${esc(c.firstname)} ${esc(c.lastname)}</h1>
        <div class="meta">Created on ${esc(fmtDate(c.created_at))} by ${esc(c.created_by)}<br>
        Updated on ${esc(fmtDate(c.updated_at))}</div></div>
      <div class="actions">
        <button class="btn green" data-assign="${Number(c.id)}">Assign to me</button>
        <button class="btn amber" data-switch="${Number(c.id)}">Switch to ${esc(other)}</button>
      </div>
    </div>
    <div id="msg" class="msg" hidden></div>
    <div class="card info">
      <div><label>Email</label><p>${esc(c.email)}</p></div>
      <div><label>Telephone</label><p>${esc(c.telephone)}</p></div>
      <div><label>Company</label><p>${esc(c.company)}</p></div>
      <div><label>Assigned To</label><p>${esc(c.assigned_to || "—")}</p></div>
    </div>
    <div class="card">
      <div class="notes-head"><h2>Notes</h2></div>
      <div class="notes-list" id="notes">${notesHtml(r.notes)}</div>
      <form id="note-form" class="add-note" data-id="${Number(c.id)}" novalidate>
        <label for="comment">Add a note about ${esc(c.firstname)}</label>
        <textarea id="comment" name="comment" rows="4" required></textarea>
        <button class="btn" type="submit">Add Note</button>
      </form>
    </div>`;
}

function notesHtml(notes) {
  if (!notes.length) return "<p>No notes yet.</p>";
  return notes
    .map(
      (
        n,
      ) => `<div class="note"><strong>${esc(((n.firstname || "") + " " + (n.lastname || "")).trim())}</strong>
    <p>${esc(n.comment)}</p><small>${esc(fmtDate(n.created_at, true))}</small></div>`,
    )
    .join("");
}

function go(name, arg) {
  if (name === "home") return showDashboard();
  if (name === "new-contact") return showNewContact();
  if (name === "users")
    return me.role === "Admin" ? showUsers() : showDashboard();
  if (name === "new-user")
    return me.role === "Admin" ? showNewUser() : showDashboard();
  if (name === "contact") return showContact(arg);
}

document.addEventListener("click", async (e) => {
  const t = e.target.closest("a,button");
  if (!t) return;
  if (t.dataset.nav) {
    e.preventDefault();
    if (t.dataset.nav === "logout") {
      await api("logout.php", {});
      me = null;
      return showLogin();
    }
    return go(t.dataset.nav);
  }
  if (t.dataset.go) return go(t.dataset.go);
  if (t.dataset.contact) {
    e.preventDefault();
    return go("contact", t.dataset.contact);
  }
  if (t.dataset.filter) {
    filter = t.dataset.filter;
    return showDashboard();
  }
  if (t.dataset.assign || t.dataset.switch) {
    const id = t.dataset.assign || t.dataset.switch;
    const action = t.dataset.assign ? "assign" : "switch";
    const r = await api("contact_update.php", { id, action });
    await showContact(id);
    msg(
      $("#msg"),
      r._ok
        ? action === "assign"
          ? "Contact assigned to you."
          : "Contact type updated."
        : r.error,
      r._ok ? "success" : "error",
    );
  }
});

document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const m = $("#msg", f) || $("#msg");
  const data = Object.fromEntries(new FormData(f));
  try {
    if (f.id === "login-form") {
      const r = await api("login.php", data);
      if (!r._ok) return msg(m, r.error || "Login failed.", "error");
      me = { id: r.id, name: r.name, role: r.role };
      return showDashboard();
    }
    if (f.id === "contact-form") {
      const r = await api("contacts_add.php", data);
      if (!r._ok) return msg(m, r.error, "error");
      return showContact(r.id);
    }
    if (f.id === "user-form") {
      const r = await api("users_add.php", data);
      if (!r._ok) return msg(m, r.error, "error");
      f.reset();
      return msg(m, "User added successfully.", "success");
    }
    if (f.id === "note-form") {
      const id = f.dataset.id;
      const r = await api("notes_add.php", {
        contact_id: id,
        comment: data.comment,
      });
      if (!r._ok) return msg($("#msg"), r.error, "error");
      await showContact(id);
      return msg($("#msg"), "Note added.", "success");
    }
  } catch (err) {}
});

(async function init() {
  try {
    const s = await (await fetch("api/session.php")).json();
    if (s.loggedIn) {
      me = { id: s.id, name: s.name, role: s.role };
      showDashboard();
    } else showLogin();
  } catch (e) {
    showLogin();
  }
})();
