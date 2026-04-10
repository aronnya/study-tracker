const form = document.getElementById("study-form");
const sessionsList = document.getElementById("sessions-list");
const totalHoursEl = document.getElementById("total-hours");
const messageEl = document.getElementById("message");
const filterModuleEl = document.getElementById("filterModule");

async function deleteSession(id) {
  try {
    const res = await fetch(`/api/sessions/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) {
      messageEl.textContent = data.error || "Failed to delete session.";
      return;
    }

    messageEl.textContent = "Study session deleted successfully!";
    fetchSessions();
    fetchTotalHours();
  } catch (error) {
    messageEl.textContent = "Failed to delete session.";
  }
}

async function fetchSessions() {
  try {
    const filterValue = filterModuleEl.value.trim();
const url = filterValue
  ? `/api/sessions?moduleName=${encodeURIComponent(filterValue)}`
  : "/api/sessions";

const res = await fetch(url);    const sessions = await res.json();

    sessionsList.innerHTML = "";

    if (sessions.length === 0) {
      sessionsList.innerHTML = "<p>No study sessions yet.</p>";
      return;
    }

    sessions.forEach((session) => {
      const div = document.createElement("div");
      div.className = "session-item";
      div.innerHTML = `
  <strong>${session.moduleName}</strong><br>
  ${session.hoursStudied} hour(s) on ${session.studyDate}<br>
  <button onclick="deleteSession('${session._id}')">Delete</button>
`;
      sessionsList.appendChild(div);
    });
  } catch (error) {
    sessionsList.innerHTML = "<p>Failed to load sessions.</p>";
  }
}

async function fetchTotalHours() {
  try {
    const res = await fetch("/api/total-hours");
    const data = await res.json();
    totalHoursEl.textContent = data.totalHours;
  } catch (error) {
    totalHoursEl.textContent = "Error";
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const moduleName = document.getElementById("moduleName").value;
  const hoursStudied = parseFloat(document.getElementById("hoursStudied").value);
  const studyDate = document.getElementById("studyDate").value;

  try {
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ moduleName, hoursStudied, studyDate }),
    });

    const data = await res.json();

    if (!res.ok) {
      messageEl.textContent = data.error || "Something went wrong.";
      return;
    }

    messageEl.textContent = "Study session added successfully!";
    form.reset();
    fetchSessions();
    fetchTotalHours();
  } catch (error) {
    messageEl.textContent = "Failed to add session.";
  }
});

filterModuleEl.addEventListener("input", fetchSessions);

fetchSessions();
fetchTotalHours();