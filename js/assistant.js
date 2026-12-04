(function () {
  "use strict";
  const ui = window.JusticeUI;
  const answers = [
    ["summary", "This fictional sample concerns a disputed sequence of events at a records office. The demo materials include statements, an exhibit register, and an interim order. This response is simulated and is not legal advice."],
    ["important facts", "The sample describes an office visit, two differing witness arrival times, and a fictional exhibit register. All details are invented for this prototype."],
    ["contradictions", "The predefined sample highlights differences in the witnesses' reported arrival times and descriptions of the entrance. These are illustrative text differences, not verified contradictions or findings."],
    ["hearing", "The sample timeline shows a fictional registration, preliminary hearing, arguments, evidence review, and a scheduled date of 18 Dec 2026."],
    ["provision", "The sample analysis lists placeholder reference A and placeholder reference B. They are fictional labels, not statutory provisions or legal citations."],
    ["judgment", "The prototype includes three fictional sample judgment records, with illustrative comparison scores. They are not real precedents."]
  ];

  function getAnswer(question) {
    const normalized = question.toLowerCase();
    const match = answers.find(([key]) => normalized.includes(key));
    return match ? match[1] : "This is a predefined demonstration response. Try a sample prompt such as case summary, important facts, potential contradictions, hearing history, legal provisions, or similar judgments.";
  }

  function addMessage(text, kind, answer) {
    const messages = document.getElementById("chatMessages");
    if (!messages) return;
    const user = document.createElement("div");
    user.className = "chat-message user";
    user.textContent = text;
    messages.appendChild(user);
    const reply = document.createElement("div");
    reply.className = "chat-message";
    reply.innerHTML = `<div class="chat-label">DEMO RESPONSE</div>${ui.escapeHtml(answer || getAnswer(text))}`;
    messages.appendChild(reply);
    messages.scrollTop = messages.scrollHeight;
  }

  document.addEventListener("click", (event) => {
    const prompt = event.target.closest("[data-prompt]");
    if (!prompt) return;
    addMessage(prompt.dataset.prompt, "prompt");
  });

  document.addEventListener("submit", (event) => {
    if (event.target.id !== "chatForm") return;
    event.preventDefault();
    const input = document.getElementById("chatInput");
    const question = input.value.trim();
    if (!question) return;
    addMessage(question, "user");
    input.value = "";
    input.focus();
  });
}());
