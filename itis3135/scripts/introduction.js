"use strict";

const defaultImage = "images/cliffethan.jpg";
const defaultCourses = [
	{ department: "ITSC", number: "3160", title: "Database Design", reason: "To understand the fundamentals of database design." },
	{ department: "ITIS", number: "3135", title: "Front End Web Development", reason: "To learn more about front-end development." },
	{ department: "ITIS", number: "3130", title: "Human Centered Computing", reason: "Required for my major." },
	{ department: "ITSC", number: "3688", title: "AI Ethics", reason: "Required for my major." },
	{ department: "MATH", number: "2164", title: "Matrices and Linear Algebra", reason: "Required for my major." }
];
const footerLinkFields = [
	["CLT Web", "clt-link"],
	["GitHub.io", "github-io-link"],
	["GitHub", "github-link"],
	["freeCodeCamp", "fcc-link"],
	["Codecademy", "codecademy-link"],
	["LinkedIn", "linkedin-link"]
];

const form = document.getElementById("introduction-form");
const courseFields = document.getElementById("course-fields");
const addCourseButton = document.getElementById("add-course");
const clearButton = document.getElementById("clear-form");

function createInput(id, labelText, value, placeholder) {
	const label = document.createElement("label");
	label.htmlFor = id;
	label.textContent = labelText;
	const input = document.createElement("input");
	input.id = id;
	input.name = id;
	input.type = "text";
	input.value = value;
	input.defaultValue = value;
	input.placeholder = placeholder;
	input.required = true;
	label.appendChild(input);
	return label;
}

function addCourse(course = { department: "", number: "", title: "", reason: "" }) {
	const index = courseFields.children.length + 1;
	const entry = document.createElement("section");
	entry.className = "course-entry";
	const heading = document.createElement("h4");
	heading.textContent = `Course ${index}`;
	entry.appendChild(heading);
	const grid = document.createElement("div");
	grid.className = "course-grid";
	grid.append(
		createInput(`course-department-${index}`, "Department", course.department, "ITIS"),
		createInput(`course-number-${index}`, "Number", course.number, "3135"),
		createInput(`course-title-${index}`, "Course Name", course.title, "Course title"),
		createInput(`course-reason-${index}`, "Reason", course.reason, "Reason for taking the course")
	);
	entry.appendChild(grid);
	const removeButton = document.createElement("button");
	removeButton.type = "button";
	removeButton.className = "remove-course";
	removeButton.textContent = "Delete Course";
	removeButton.addEventListener("click", () => {
		entry.remove();
		renumberCourses();
	});
	entry.appendChild(removeButton);
	courseFields.appendChild(entry);
}

function renumberCourses() {
	[...courseFields.children].forEach((entry, courseIndex) => {
		const number = courseIndex + 1;
		entry.querySelector("h4").textContent = `Course ${number}`;
		entry.querySelectorAll("input").forEach((input) => {
			const field = input.id.replace(/-\d+$/, "");
			input.id = `${field}-${number}`;
			input.name = `${field}-${number}`;
			input.closest("label").htmlFor = input.id;
		});
	});
}

function loadDefaultCourses() {
	courseFields.replaceChildren();
	defaultCourses.forEach(addCourse);
}

function getValue(id) {
	return document.getElementById(id).value.trim();
}

function getCourses() {
	return [...courseFields.querySelectorAll(".course-entry")].map((entry) => {
		const inputs = entry.querySelectorAll("input");
		return {
			department: inputs[0].value.trim(),
			number: inputs[1].value.trim(),
			title: inputs[2].value.trim(),
			reason: inputs[3].value.trim()
		};
	});
}

function collectIntroductionData() {
	return {
		firstName: getValue("first-name"),
		middleName: getValue("middle-name"),
		nickname: getValue("nickname"),
		lastName: getValue("last-name"),
		mascotAdjective: getValue("mascot-adjective"),
		mascotAnimal: getValue("mascot-animal"),
		divider: getValue("divider"),
		pictureAlt: getValue("picture-alt"),
		caption: getValue("caption"),
		personalStatement: getValue("personal-statement"),
		personalBackground: getValue("personal-background"),
		professionalBackground: getValue("professional-background"),
		academicBackground: getValue("academic-background"),
		primaryComputer: getValue("primary-computer"),
		primaryLocation: getValue("primary-location"),
		alternateComputer: getValue("alternate-computer"),
		courses: getCourses(),
		quote: getValue("quote"),
		quoteAuthor: getValue("quote-author"),
		funnyThing: getValue("funny-thing"),
		somethingToShare: getValue("something-share"),
		acknowledgment: getValue("acknowledgment"),
		acknowledgmentDate: getValue("acknowledgment-date"),
		footerLinks: footerLinkFields.map(([label, fieldId]) => ({ label, url: getValue(fieldId) }))
	};
}

function escapeMarkup(value) {
	return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function downloadText(filename, type, content) {
	const link = document.createElement("a");
	link.href = URL.createObjectURL(new Blob([content], { type }));
	link.download = filename;
	link.click();
	URL.revokeObjectURL(link.href);
}

function exportIntroduction(format) {
	const data = collectIntroductionData();
	if (format === "json") {
		downloadText("introduction.json", "application/json", JSON.stringify(data, null, 2));
		return;
	}
	if (format === "xml") {
		const fields = Object.entries(data)
			.filter(([, value]) => !Array.isArray(value))
			.map(([key, value]) => `  <${key}>${escapeMarkup(value)}</${key}>`)
			.join("\n");
		downloadText("introduction.xml", "application/xml", `<introduction>\n${fields}\n</introduction>\n`);
		return;
	}
	const name = [data.firstName, data.middleName, data.lastName].filter(Boolean).map(escapeMarkup).join(" ");
	const html = `<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="UTF-8"><title>${name} | Introduction</title></head>\n<body><main><h1>${name}</h1><p>${escapeMarkup(data.personalStatement)}</p><blockquote>${escapeMarkup(data.quote)} — ${escapeMarkup(data.quoteAuthor)}</blockquote></main></body>\n</html>\n`;
	downloadText("introduction.html", "text/html", html);
}

function fileToDataUrl(file) {
	return new Promise((resolve, reject) => {
		if (!file) {
			resolve(defaultImage);
			return;
		}
		const reader = new FileReader();
		reader.addEventListener("load", () => resolve(reader.result));
		reader.addEventListener("error", () => reject(new Error("The selected image could not be loaded.")));
		reader.readAsDataURL(file);
	});
}

function appendLabeledItem(list, labelText, value) {
	const item = document.createElement("li");
	const label = document.createElement("strong");
	label.textContent = `${labelText}:`;
	item.append(label, ` ${value}`);
	list.appendChild(item);
	return item;
}

function updateFooterLinks(linkValues) {
	const footer = document.querySelector("footer");
	if (!footer) {
		setTimeout(() => updateFooterLinks(linkValues), 100);
		return;
	}
	linkValues.forEach(([label, url]) => {
		const link = [...footer.querySelectorAll("a")].find((anchor) => anchor.textContent.trim() === label);
		if (link) link.href = url;
	});
}

function buildIntroduction(imageSource) {
	const main = document.querySelector("main");
	const firstName = getValue("first-name");
	const middleName = getValue("middle-name");
	const nickname = getValue("nickname");
	const lastName = getValue("last-name");
	const divider = getValue("divider");
	const mascot = `${getValue("mascot-adjective")} ${getValue("mascot-animal")}`;
	const nameParts = [firstName, nickname ? `'${nickname}'` : "", middleName, lastName].filter(Boolean);

	const pageHeading = document.createElement("h2");
	pageHeading.textContent = "Introduction Form";
	const hiddenHeadings = [
		["h3", "Student Profile"],
		["h4", "Student Identity"],
		["h5", "Display Name"]
	].map(([tag, text]) => {
		const heading = document.createElement(tag);
		heading.hidden = true;
		heading.textContent = text;
		return heading;
	});
	const displayName = document.createElement("h6");
	displayName.textContent = `${nameParts.join(" ")} ${divider} ${mascot}`;
	const statement = document.createElement("p");
	statement.textContent = getValue("personal-statement");

	const figure = document.createElement("figure");
	const image = document.createElement("img");
	image.src = imageSource;
	image.alt = getValue("picture-alt");
	const caption = document.createElement("figcaption");
	caption.textContent = getValue("caption");
	figure.append(image, caption);

	const list = document.createElement("ul");
	appendLabeledItem(list, "Personal Background", getValue("personal-background"));
	appendLabeledItem(list, "Professional Background", getValue("professional-background"));
	appendLabeledItem(list, "Academic Background", getValue("academic-background"));
	appendLabeledItem(list, "Primary Work Computer", getValue("primary-computer"));
	appendLabeledItem(list, "Primary Work Location", getValue("primary-location"));
	appendLabeledItem(list, "Alternate Computer", getValue("alternate-computer"));
	const courseItem = document.createElement("li");
	const courseLabel = document.createElement("strong");
	courseLabel.textContent = "Courses I’m Taking:";
	const courseList = document.createElement("ol");
	getCourses().forEach((course) => {
		const item = document.createElement("li");
		const title = document.createElement("strong");
		title.textContent = `${course.department} ${course.number} - ${course.title}:`;
		item.append(title, ` ${course.reason}`);
		courseList.appendChild(item);
	});
	courseItem.append(courseLabel, courseList);
	list.appendChild(courseItem);
	if (getValue("funny-thing")) appendLabeledItem(list, "Funny/Interesting Fact", getValue("funny-thing"));
	if (getValue("something-share")) appendLabeledItem(list, "Something I Would Like to Share", getValue("something-share"));

	const quote = document.createElement("blockquote");
	quote.append(`“${getValue("quote")}”`, document.createElement("br"), `– ${getValue("quote-author")}`);
	const acknowledgment = document.createElement("p");
	const signature = document.createElement("em");
	signature.textContent = `${nameParts.join(" ")}, ${getValue("acknowledgment-date")}`;
	acknowledgment.append(`${getValue("acknowledgment")} `, signature);
	const restart = document.createElement("p");
	const restartLink = document.createElement("a");
	restartLink.href = "introduction_form.html";
	restartLink.textContent = "Create Another Introduction";
	restart.appendChild(restartLink);

	main.replaceChildren(pageHeading, ...hiddenHeadings, displayName, statement, figure, list, quote, acknowledgment, restart);
}

async function submitIntroduction(event) {
	event.preventDefault();
	if (courseFields.children.length === 0) {
		addCourse();
		courseFields.querySelector("input").focus();
		return;
	}
	if (!form.checkValidity()) {
		form.reportValidity();
		return;
	}
	try {
		const linkValues = footerLinkFields.map(([label, fieldId]) => [label, getValue(fieldId)]);
		const imageSource = await fileToDataUrl(document.getElementById("picture").files[0]);
		updateFooterLinks(linkValues);
		buildIntroduction(imageSource);
	} catch (error) {
		window.alert(error.message);
	}
}

function clearForm() {
	form.querySelectorAll("input, textarea, select").forEach((control) => {
		if (control.type === "file") control.value = "";
		else control.value = "";
	});
}

loadDefaultCourses();
addCourseButton.addEventListener("click", () => addCourse());
clearButton.addEventListener("click", clearForm);
document.getElementById("generate-html").addEventListener("click", () => exportIntroduction("html"));
document.getElementById("generate-json").addEventListener("click", () => exportIntroduction("json"));
document.getElementById("generate-xml").addEventListener("click", () => exportIntroduction("xml"));
form.addEventListener("submit", submitIntroduction);
form.addEventListener("reset", () => {
	setTimeout(loadDefaultCourses, 0);
});
