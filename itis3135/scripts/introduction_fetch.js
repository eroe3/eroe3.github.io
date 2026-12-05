"use strict";

const introductionApi = "https://intro-form.tommyhost.ing/";
const gallery = document.getElementById("profile-gallery");
const statusMessage = document.getElementById("gallery-status");
const searchInput = document.getElementById("profile-search");
const sortSelect = document.getElementById("profile-sort");
const randomButton = document.getElementById("random-profile");
const spotlight = document.getElementById("profile-spotlight");
const spotlightContent = document.getElementById("spotlight-content");
let profiles = [];

function textValue(value, fallback = "Not provided") {
	return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function normalizeCourse(course) {
	return {
		department: textValue(course.department, "Course"),
		number: textValue(course.courseNumber || course.number, ""),
		title: textValue(course.courseTitle || course.title || course.name, "Untitled course"),
		reason: textValue(course.reasonForTaking || course.reason, "No reason provided")
	};
}

function normalizeProfile(username, record) {
	const data = record?.introductionData || {};
	const personal = data.personalInfo || {};
	const firstName = textValue(data.firstName, "Unknown");
	const lastName = textValue(data.lastName, "Student");
	const nickname = textValue(data.nickname, "");
	const name = [firstName, nickname ? `“${nickname}”` : "", lastName].filter(Boolean).join(" ");
	const adjective = textValue(data.adjectives || data.mascotAdjective, "Mystery");
	const animal = textValue(data.animal || data.mascotAnimal, "Mascot");
	const statement = textValue(personal.statement || data.statement || data.personalStatement);
	const courses = Array.isArray(data.courses) ? data.courses.map(normalizeCourse) : [];
	const quote = textValue(data.quote);
	const quoteAuthor = textValue(data.quoteAuthor, "Unknown author");
	const lastUpdated = textValue(record?.lastUpdated, "");
	return {
		username,
		name,
		mascot: `${adjective} ${animal}`,
		image: textValue(data.img, ""),
		imageAlt: textValue(data.pictureAlt, `Portrait submitted by ${name}`),
		caption: textValue(data.caption, name),
		statement,
		courses,
		quote,
		quoteAuthor,
		lastUpdated,
		jsonUrl: textValue(record?.jsonUrl, ""),
		searchText: [username, name, adjective, animal, statement, quote, quoteAuthor, ...courses.flatMap((course) => Object.values(course))]
			.join(" ").toLowerCase()
	};
}

function createDetail(labelText, value) {
	const paragraph = document.createElement("p");
	const label = document.createElement("strong");
	label.textContent = `${labelText}:`;
	paragraph.append(label, ` ${value}`);
	return paragraph;
}

function createProfileCard(profile, expanded = false) {
	const card = document.createElement("article");
	card.className = "profile-card";

	const figure = document.createElement("figure");
	const image = document.createElement("img");
	image.src = profile.image;
	image.alt = profile.imageAlt;
	image.loading = "lazy";
	const caption = document.createElement("figcaption");
	caption.textContent = profile.caption;
	figure.append(image, caption);

	const heading = document.createElement("h4");
	heading.className = "profile-name";
	heading.textContent = profile.name;
	const username = createDetail("Username", profile.username);
	const mascot = createDetail("Mascot", profile.mascot);
	const statement = document.createElement("p");
	statement.textContent = profile.statement;

	const details = document.createElement("details");
	details.open = expanded;
	const summary = document.createElement("summary");
	summary.textContent = "Quote, courses, and submission details";
	const quote = document.createElement("blockquote");
	quote.append(`“${profile.quote}”`, document.createElement("br"), `– ${profile.quoteAuthor}`);
	const courseHeading = document.createElement("p");
	const courseLabel = document.createElement("strong");
	courseLabel.textContent = "Courses:";
	courseHeading.appendChild(courseLabel);
	const courseList = document.createElement("ul");
	if (profile.courses.length) {
		profile.courses.forEach((course) => {
			const item = document.createElement("li");
			item.textContent = `${course.department} ${course.number} — ${course.title}: ${course.reason}`;
			courseList.appendChild(item);
		});
	} else {
		const item = document.createElement("li");
		item.textContent = "No courses provided";
		courseList.appendChild(item);
	}
	const updated = createDetail("Last updated", profile.lastUpdated ? new Date(profile.lastUpdated).toLocaleString() : "Not provided");
	details.append(summary, quote, courseHeading, courseList, updated);
	if (profile.jsonUrl) {
		const sourceLink = document.createElement("a");
		sourceLink.href = profile.jsonUrl;
		sourceLink.target = "_blank";
		sourceLink.rel = "noopener";
		sourceLink.textContent = "View this introduction’s JSON source";
		details.appendChild(sourceLink);
	}

	card.append(figure, heading, username, mascot, statement, details);
	return card;
}

function getVisibleProfiles() {
	const query = searchInput.value.trim().toLowerCase();
	const visible = profiles.filter((profile) => profile.searchText.includes(query));
	return visible.sort((first, second) => {
		if (sortSelect.value === "newest") return second.lastUpdated.localeCompare(first.lastUpdated);
		if (sortSelect.value === "username") return first.username.localeCompare(second.username);
		return first.name.localeCompare(second.name);
	});
}

function renderGallery() {
	const visible = getVisibleProfiles();
	gallery.replaceChildren(...visible.map((profile) => createProfileCard(profile)));
	statusMessage.textContent = visible.length === profiles.length
		? `Showing all ${profiles.length} class introductions.`
		: `Showing ${visible.length} of ${profiles.length} class introductions.`;
	if (!visible.length) {
		const message = document.createElement("p");
		message.className = "empty-gallery";
		message.textContent = "No introductions match that search. Try another name, mascot, course, or quotation.";
		gallery.appendChild(message);
	}
}

function showRandomProfile() {
	const visible = getVisibleProfiles();
	const pool = visible.length ? visible : profiles;
	if (!pool.length) return;
	const selected = pool[Math.floor(Math.random() * pool.length)];
	spotlightContent.replaceChildren(createProfileCard(selected, true));
	spotlight.hidden = false;
	spotlight.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadIntroductions() {
	try {
		const response = await fetch(introductionApi);
		if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
		const all = await response.json();
		profiles = Object.entries(all)
			.map(([username, record]) => normalizeProfile(username, record))
			.filter((profile) => profile.image);
		randomButton.disabled = profiles.length === 0;
		renderGallery();
	} catch {
		gallery.replaceChildren();
		statusMessage.textContent = "The class introductions could not be loaded right now. Please refresh the page and try again.";
		randomButton.disabled = true;
	}
}

searchInput.addEventListener("input", renderGallery);
sortSelect.addEventListener("change", renderGallery);
randomButton.addEventListener("click", showRandomProfile);
loadIntroductions();
