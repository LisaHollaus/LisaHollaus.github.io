(function() {
	'use strict';

	var projects;
	var cardTemplate = document.getElementById('project-card-template');
	var modalTemplate = document.getElementById('project-modal-template');
	var featuredContainer = document.getElementById('featured-projects');
	var moreContainer = document.getElementById('more-projects');
	var errorMessage = document.getElementById('project-load-error');

	function localized(value, field, projectId) {
		if (!value || typeof value.en !== 'string' || typeof value.de !== 'string') {
			throw new Error('Project "' + projectId + '" is missing English or German "' + field + '".');
		}

		return value[document.documentElement.lang === 'de' ? 'de' : 'en'];
	}

	function createProjectCard(project) {
		var language = document.documentElement.lang === 'de' ? 'de' : 'en';
		var fragment = document.importNode(cardTemplate.content, true);
		var card = fragment.querySelector('.project-card');
		var imageSlot = fragment.querySelector('.project-image-slot');
		var action = fragment.querySelector('.project-action');

		card.querySelector('h3').textContent = localized(project.title, 'title', project.id);
		card.querySelector('.project-type').textContent = localized(project.category, 'category', project.id);
		card.querySelector('.project-description').textContent = localized(project.description, 'description', project.id);
		card.querySelector('.project-tools-label').textContent = language === 'de' ? 'Werkzeuge & Methoden:' : 'Tools & methods:';
		card.querySelector('.project-tools span').textContent = localized(project.tools, 'tools', project.id);

		if (project.image) {
			if (!project.imageAlt || typeof project.imageAlt.en !== 'string' || typeof project.imageAlt.de !== 'string') {
				throw new Error('Project "' + project.id + '" has an image but is missing localized imageAlt text.');
			}

			var imageLink = document.createElement('a');
			var image = document.createElement('img');
			imageLink.className = 'project-image-link';
			imageLink.href = '#project-modal-' + project.id;
			imageLink.setAttribute('aria-label', (language === 'de' ? 'Vergrößerte Ansicht von ' : 'Open enlarged image of ') + localized(project.title, 'title', project.id));
			image.src = project.image;
			image.alt = localized(project.imageAlt, 'imageAlt', project.id);
			imageLink.appendChild(image);
			imageSlot.parentNode.replaceChild(imageLink, imageSlot);
		} else {
			imageSlot.remove();
		}

		if (project.action) {
			var actionLabel = fragment.querySelector('.project-action a');
			actionLabel.href = project.action.href;
			actionLabel.textContent = localized(project.action.label, 'action label', project.id);
			if (project.action.external) {
				actionLabel.target = '_blank';
				actionLabel.rel = 'noopener';
			}
			if (project.action.download) actionLabel.download = '';
		} else {
			action.remove();
		}

		return fragment;
	}

	function createProjectModal(project) {
		var language = document.documentElement.lang === 'de' ? 'de' : 'en';
		var fragment = document.importNode(modalTemplate.content, true);
		var modal = fragment.querySelector('.project-popup');
		var modalId = 'project-modal-' + project.id;

		modal.id = modalId;
		var image = document.createElement('img');
		image.src = project.image;
		image.alt = localized(project.imageAlt, 'imageAlt', project.id);
		modal.querySelector('.media').appendChild(image);
		modal.querySelector('h4').textContent = localized(project.title, 'title', project.id);
		modal.querySelector('.categories').textContent = localized(project.category, 'category', project.id);
		modal.querySelector('.popup-modal-dismiss').textContent = language === 'de' ? 'Schließen' : 'Close';

		return fragment;
	}

	function renderProjects() {
		var ids = {};
		var i;
		var project;
		var container;

		featuredContainer.textContent = '';
		moreContainer.textContent = '';
		document.getElementById('project-modals').textContent = '';

		for (i = 0; i < projects.length; i++) {
			project = projects[i];
			if (!/^[a-z0-9-]+$/.test(project.id) || ids[project.id]) {
				throw new Error('Project ids must be unique lowercase letters, numbers, or hyphens: "' + project.id + '".');
			}
			ids[project.id] = true;

			if (project.group === 'featured') {
				container = featuredContainer;
			} else if (project.group === 'more') {
				container = moreContainer;
			} else {
				throw new Error('Project "' + project.id + '" must use group "featured" or "more".');
			}

			container.appendChild(createProjectCard(project));
			if (project.image) {
				document.getElementById('project-modals').appendChild(createProjectModal(project));
			}
		}

		errorMessage.hidden = true;
		var renderedEvent = document.createEvent('Event');
		renderedEvent.initEvent('portfolioProjectsRendered', true, false);
		document.dispatchEvent(renderedEvent);
	}

	function showLoadError(error) {
		console.error('Could not load portfolio projects.', error);
		errorMessage.textContent = document.documentElement.lang === 'de'
			? 'Die Projekte konnten nicht geladen werden. Bitte lade die Seite erneut.'
			: 'Projects could not be loaded. Please reload the page.';
		errorMessage.hidden = false;
	}

	if (!cardTemplate || !modalTemplate || !featuredContainer || !moreContainer || !errorMessage) {
		console.error('Portfolio templates or project containers are missing from index.html.');
		return;
	}

	document.addEventListener('portfolioLanguageChanged', function() {
		if (projects) {
			try {
				renderProjects();
			} catch (error) {
				showLoadError(error);
			}
		} else if (!errorMessage.hidden) {
			errorMessage.textContent = document.documentElement.lang === 'de'
				? 'Die Projekte konnten nicht geladen werden. Bitte lade die Seite erneut.'
				: 'Projects could not be loaded. Please reload the page.';
		}
	});

	fetch('data/projects.json')
		.then(function(response) {
			if (!response.ok) throw new Error('Request failed with status ' + response.status + '.');
			return response.json();
		})
		.then(function(data) {
			if (!Array.isArray(data)) throw new Error('The project data must be a JSON array.');
			projects = data;
			renderProjects();
		})
		.catch(showLoadError);
})();
