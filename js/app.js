(function(){
	'use strict';

	// Elements
	const html = document.documentElement;
	const themeToggle = document.getElementById('themeToggle');
	const addForm = document.getElementById('addForm');
	const newTitle = document.getElementById('newTitle');
	const newDue = document.getElementById('newDue');
	const newPriority = document.getElementById('newPriority');
	const searchInput = document.getElementById('searchInput');
	const taskList = document.getElementById('taskList');
	const filterList = document.getElementById('filterList');
	const bulkBar = document.getElementById('bulkBar');
	const selectedCount = document.getElementById('selectedCount');
	const bulkComplete = document.getElementById('bulkComplete');
	const bulkDelete = document.getElementById('bulkDelete');
	const bulkClear = document.getElementById('bulkClear');

	// State
	/** @typedef {{ id:string, title:string, completed:boolean, priority:1|2|3, due?:string, createdAt:number, position:number, selected?:boolean }} Task */
	let tasks = [];
	let filter = 'all';
	let search = '';
	let priorityFilter = new Set(); // 1,2,3

	// Persistence
	const store = {
		load() {
			try { return JSON.parse(localStorage.getItem('todo-pro-tasks')||'[]'); } catch { return []; }
		},
		save(list) {
			localStorage.setItem('todo-pro-tasks', JSON.stringify(list));
		},
		loadTheme() {
			return localStorage.getItem('todo-pro-theme') || 'light';
		},
		saveTheme(t) { localStorage.setItem('todo-pro-theme', t); }
	};

	// Theme
	function applyTheme() {
		const theme = store.loadTheme();
		html.setAttribute('data-theme', theme);
	}
	function toggleTheme() {
		const curr = html.getAttribute('data-theme') || 'light';
		const next = curr === 'light' ? 'dark' : 'light';
		html.setAttribute('data-theme', next);
		store.saveTheme(next);
	}

	// Utilities
	function uid() { return Math.random().toString(36).slice(2, 10); }
	function todayStr() { return new Date().toISOString().slice(0,10); }
	function isOverdue(due, completed) { return !!due && !completed && due < todayStr(); }

	// CRUD
	function addTask(title, due, priority) {
		const position = tasks.length ? Math.max(...tasks.map(t => t.position)) + 1 : 1;
		tasks.push({ id: uid(), title: title.trim(), completed: false, priority: Number(priority)||2, due: due||undefined, createdAt: Date.now(), position });
		saveAndRender();
	}
	function updateTask(id, changes) {
		tasks = tasks.map(t => t.id === id ? { ...t, ...changes } : t);
		saveAndRender();
	}
	function removeTask(id) {
		tasks = tasks.filter(t => t.id !== id);
		saveAndRender();
	}

	function saveAndRender() {
		store.save(tasks);
		render();
	}

	// Filters
	function applyFilters(list) {
		let result = list;
		if (filter === 'active') result = result.filter(t => !t.completed);
		if (filter === 'completed') result = result.filter(t => t.completed);
		if (filter === 'today') result = result.filter(t => t.due === todayStr());
		if (filter === 'overdue') result = result.filter(t => isOverdue(t.due, t.completed));
		if (priorityFilter.size) result = result.filter(t => priorityFilter.has(t.priority));
		if (search) {
			const q = search.toLowerCase();
			result = result.filter(t => t.title.toLowerCase().includes(q));
		}
		return result.sort((a,b) => a.position - b.position || Number(a.completed) - Number(b.completed));
	}

	// Rendering
	function render() {
		const filtered = applyFilters(tasks);
		taskList.innerHTML = '';
		for (const task of filtered) {
			const li = document.createElement('li');
			li.className = 'task';
			li.draggable = true;
			li.dataset.id = task.id;

			const select = document.createElement('input');
			select.type = 'checkbox';
			select.className = 'select-box';
			select.checked = !!task.selected;
			select.addEventListener('change', () => { updateTask(task.id, { selected: select.checked }); updateBulkBar(); });

			const checkbox = document.createElement('input');
			checkbox.type = 'checkbox';
			checkbox.className = 'checkbox';
			checkbox.checked = task.completed;
			checkbox.addEventListener('change', () => updateTask(task.id, { completed: checkbox.checked }));

			const titleWrap = document.createElement('div');
			titleWrap.className = 'task-title';

			const titleLine = document.createElement('div');
			titleLine.className = 'title-line';
			const title = document.createElement('span');
			title.className = 'title' + (task.completed ? ' completed' : '');
			title.textContent = task.title;
			title.contentEditable = 'true';
			title.spellcheck = true;
			title.addEventListener('blur', () => {
				const val = title.textContent.trim();
				if (!val) { title.textContent = task.title; return; }
				if (val !== task.title) updateTask(task.id, { title: val });
			});

			const meta = document.createElement('div');
			meta.className = 'meta';
			const pri = document.createElement('span');
			pri.className = 'badge priority p' + task.priority;
			pri.textContent = task.priority === 1 ? 'High' : task.priority === 2 ? 'Medium' : 'Low';
			const due = document.createElement('span');
			due.className = 'due';
			due.textContent = task.due ? `Due ${task.due}` + (isOverdue(task.due, task.completed) ? ' • Overdue' : '') : 'No due date';

			meta.appendChild(pri);
			meta.appendChild(due);

			titleLine.appendChild(title);
			titleWrap.appendChild(titleLine);
			titleWrap.appendChild(meta);

			const actions = document.createElement('div');
			actions.className = 'actions-row';
			const editDate = document.createElement('input');
			editDate.type = 'date';
			editDate.value = task.due || '';
			editDate.className = 'input';
			editDate.addEventListener('change', () => updateTask(task.id, { due: editDate.value || undefined }));
			const editPri = document.createElement('select');
			editPri.className = 'select';
			editPri.innerHTML = '<option value="1">High</option><option value="2">Medium</option><option value="3">Low</option>';
			editPri.value = String(task.priority);
			editPri.addEventListener('change', () => updateTask(task.id, { priority: Number(editPri.value) }));
			const del = document.createElement('button');
			del.className = 'btn btn-ghost danger';
			del.textContent = 'Delete';
			del.addEventListener('click', () => removeTask(task.id));

			actions.appendChild(editDate);
			actions.appendChild(editPri);
			actions.appendChild(del);

			li.appendChild(select);
			li.appendChild(checkbox);
			li.appendChild(titleWrap);
			li.appendChild(actions);

			attachDnDEvents(li);
			taskList.appendChild(li);
		}

		updateBulkBar();
	}

	function updateBulkBar() {
		const n = tasks.filter(t => t.selected).length;
		selectedCount.textContent = String(n);
		bulkBar.hidden = n === 0;
	}

	// Drag and drop ordering
	let dragId = null;
	function attachDnDEvents(el) {
		el.addEventListener('dragstart', () => {
			dragId = el.dataset.id;
			el.classList.add('dragging');
		});
		el.addEventListener('dragend', () => {
			document.querySelectorAll('.task.dragover').forEach(x=>x.classList.remove('dragover'));
			el.classList.remove('dragging');
			dragId = null;
			// reassign sequential positions
			document.querySelectorAll('#taskList .task').forEach((node, idx) => {
				const id = node.dataset.id;
				tasks = tasks.map(t => t.id === id ? { ...t, position: idx + 1 } : t);
			});
			saveAndRender();
		});
		el.addEventListener('dragover', (e) => {
			e.preventDefault();
			el.classList.add('dragover');
		});
		el.addEventListener('dragleave', () => el.classList.remove('dragover'));
		el.addEventListener('drop', (e) => {
			e.preventDefault();
			el.classList.remove('dragover');
			const targetId = el.dataset.id;
			if (!dragId || dragId === targetId) return;
			// reorder in DOM
			const dragging = [...taskList.children].find(n => n.dataset.id === dragId);
			taskList.insertBefore(dragging, el);
		});
	}

	// Events
	addForm?.addEventListener('submit', (e) => {
		e.preventDefault();
		if (!newTitle.value.trim()) return;
		addTask(newTitle.value, newDue.value, newPriority.value);
		addForm.reset();
		newTitle.focus();
	});

	searchInput?.addEventListener('input', () => { search = searchInput.value.trim(); render(); });

	filterList?.addEventListener('click', (e) => {
		const btn = e.target.closest('button[data-filter]');
		if (!btn) return;
		filter = btn.dataset.filter;
		[...filterList.querySelectorAll('.chip')].forEach(x => x.classList.toggle('is-active', x === btn));
		render();
	});

	// priority checkboxes in sidebar
	document.querySelectorAll('.priority-group input[type="checkbox"]').forEach(chk => {
		chk.addEventListener('change', () => {
			const p = Number(chk.getAttribute('data-priority'));
			if (chk.checked) priorityFilter.add(p); else priorityFilter.delete(p);
			render();
		});
	});

	// Bulk actions
	bulkComplete?.addEventListener('click', () => {
		tasks = tasks.map(t => t.selected ? { ...t, completed: true, selected: false } : t);
		saveAndRender();
	});
	bulkDelete?.addEventListener('click', () => {
		tasks = tasks.filter(t => !t.selected);
		saveAndRender();
	});
	bulkClear?.addEventListener('click', () => {
		tasks = tasks.filter(t => !t.completed);
		saveAndRender();
	});

	// Shortcuts
	document.addEventListener('keydown', (e) => {
		if (e.key === '/') { e.preventDefault(); searchInput?.focus(); }
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
			e.preventDefault();
			tasks = tasks.map(t => ({ ...t, selected: true }));
			updateBulkBar();
		}
	});

	// Theme
	applyTheme();
	themeToggle?.addEventListener('click', toggleTheme);

	// Init
	tasks = store.load();
	render();
})();
