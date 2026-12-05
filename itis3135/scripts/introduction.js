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
	const pictureFile = document.getElementById("picture").files[0];
	return {
		firstName: getValue("first-name"),
		middleName: getValue("middle-name"),
		nickname: getValue("nickname"),
		lastName: getValue("last-name"),
		mascotAdjective: getValue("mascot-adjective"),
		mascotAnimal: getValue("mascot-animal"),
		divider: getValue("divider"),
		img: pictureFile ? `images/${pictureFile.name}` : defaultImage,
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

function createHtmlCode(data) {
	const nameParts = [data.firstName, data.nickname ? `'${data.nickname}'` : "", data.middleName, data.lastName].filter(Boolean);
	const fullName = nameParts.join(" ");
	const courseItems = data.courses.map((course) =>
		`\t\t\t\t\t<li><strong>${escapeMarkup(course.department)} ${escapeMarkup(course.number)} - ${escapeMarkup(course.title)}:</strong> ${escapeMarkup(course.reason)}</li>`
	).join("\n");
	const optionalItems = [
		data.funnyThing ? `\t\t\t\t<li><strong>Funny/Interesting Fact:</strong> ${escapeMarkup(data.funnyThing)}</li>` : "",
		data.somethingToShare ? `\t\t\t\t<li><strong>Something I Would Like to Share:</strong> ${escapeMarkup(data.somethingToShare)}</li>` : ""
	].filter(Boolean).join("\n");
	const profileLinks = data.footerLinks.map((link) =>
		`\t\t\t<a href="${escapeMarkup(link.url)}">${escapeMarkup(link.label)}</a>`
	).join("\n");

	return `<!DOCTYPE html>
<html lang="en">
\t<head>
\t\t<meta charset="UTF-8">
\t\t<meta name="viewport" content="width=device-width, initial-scale=1.0">
\t\t<title>${escapeMarkup(fullName)} | Introduction Form</title>
\t</head>
\t<body>
\t\t<header>
\t\t\t<h1>${escapeMarkup(fullName)} ${escapeMarkup(data.divider)} ${escapeMarkup(data.mascotAdjective)} ${escapeMarkup(data.mascotAnimal)}</h1>
\t\t</header>
\t\t<main>
\t\t\t<h2>Introduction Form</h2>
\t\t\t<h6>${escapeMarkup(fullName)} ${escapeMarkup(data.divider)} ${escapeMarkup(data.mascotAdjective)} ${escapeMarkup(data.mascotAnimal)}</h6>
\t\t\t<p>${escapeMarkup(data.personalStatement)}</p>
\t\t\t<figure>
\t\t\t\t<img src="${escapeMarkup(data.img)}" alt="${escapeMarkup(data.pictureAlt)}">
\t\t\t\t<figcaption>${escapeMarkup(data.caption)}</figcaption>
\t\t\t</figure>
\t\t\t<ul>
\t\t\t\t<li><strong>Personal Background:</strong> ${escapeMarkup(data.personalBackground)}</li>
\t\t\t\t<li><strong>Professional Background:</strong> ${escapeMarkup(data.professionalBackground)}</li>
\t\t\t\t<li><strong>Academic Background:</strong> ${escapeMarkup(data.academicBackground)}</li>
\t\t\t\t<li><strong>Primary Work Computer:</strong> ${escapeMarkup(data.primaryComputer)}</li>
\t\t\t\t<li><strong>Primary Work Location:</strong> ${escapeMarkup(data.primaryLocation)}</li>
\t\t\t\t<li><strong>Alternate Computer:</strong> ${escapeMarkup(data.alternateComputer)}</li>
\t\t\t\t<li><strong>Courses I’m Taking:</strong>
\t\t\t\t\t<ol>
${courseItems}
\t\t\t\t\t</ol>
\t\t\t\t</li>
${optionalItems}
\t\t\t</ul>
\t\t\t<blockquote>“${escapeMarkup(data.quote)}”<br>– ${escapeMarkup(data.quoteAuthor)}</blockquote>
\t\t\t<p>${escapeMarkup(data.acknowledgment)} <em>${escapeMarkup(fullName)}, ${escapeMarkup(data.acknowledgmentDate)}</em></p>
\t\t</main>
\t\t<footer>
${profileLinks}
\t\t</footer>
\t</body>
</html>`;
}

function createXmlCode(data) {
	const fields = Object.entries(data)
		.filter(([key]) => key !== "courses" && key !== "footerLinks")
		.map(([key, value]) => `\t<${key}>${escapeMarkup(value)}</${key}>`)
		.join("\n");
	const courses = data.courses.map((course) => `\t\t<course>
\t\t\t<department>${escapeMarkup(course.department)}</department>
\t\t\t<number>${escapeMarkup(course.number)}</number>
\t\t\t<title>${escapeMarkup(course.title)}</title>
\t\t\t<reason>${escapeMarkup(course.reason)}</reason>
\t\t</course>`).join("\n");
	const links = data.footerLinks.map((link) => `\t\t<link>
\t\t\t<label>${escapeMarkup(link.label)}</label>
\t\t\t<url>${escapeMarkup(link.url)}</url>
\t\t</link>`).join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>
<introduction>
${fields}
\t<courses>
${courses}
\t</courses>
\t<footerLinks>
${links}
\t</footerLinks>
</introduction>`;
}

function showGeneratedCode(format) {
	const data = collectIntroductionData();
	let code = createHtmlCode(data);
	if (format === "json") code = JSON.stringify(data, null, 2);
	if (format === "xml") code = createXmlCode(data);

	document.getElementById("generated-code")?.remove();
	const output = document.createElement("section");
	output.id = "generated-code";
	output.className = "generated-code";
	const heading = document.createElement("h4");
	heading.textContent = `Generated ${format.toUpperCase()}`;
	const label = document.createElement("label");
	label.htmlFor = "generated-code-text";
	label.textContent = `Raw ${format.toUpperCase()} code`;
	const textarea = document.createElement("textarea");
	textarea.id = "generated-code-text";
	textarea.rows = 24;
	textarea.readOnly = true;
	textarea.value = code;
	label.appendChild(textarea);
	output.append(heading, label);
	form.appendChild(output);
	textarea.focus();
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
	document.getElementById("generated-code")?.remove();
	form.querySelectorAll("input, textarea, select").forEach((control) => {
		if (control.type === "file") control.value = "";
		else control.value = "";
	});
}

loadDefaultCourses();
addCourseButton.addEventListener("click", () => addCourse());
clearButton.addEventListener("click", clearForm);
document.getElementById("generate-html").addEventListener("click", () => showGeneratedCode("html"));
document.getElementById("generate-json").addEventListener("click", () => showGeneratedCode("json"));
document.getElementById("generate-xml").addEventListener("click", () => showGeneratedCode("xml"));
form.addEventListener("submit", submitIntroduction);
form.addEventListener("reset", () => {
	document.getElementById("generated-code")?.remove();
	setTimeout(loadDefaultCourses, 0);
});
