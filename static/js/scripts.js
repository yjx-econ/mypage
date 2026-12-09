async function fetchText(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`${path} returned HTTP ${response.status}`);
    }
    return response.text();
}

async function loadConfig() {
    try {
        const yaml = await fetchText('contents/config.yml');
        const config = jsyaml.load(yaml);
        for (const element of document.querySelectorAll('[data-config]')) {
            const value = config?.[element.id];
            if (typeof value === 'string' && value.trim()) {
                element.textContent = value;
            }
        }
    } catch (error) {
        console.warn('Using the default site text.', error);
    }
}

async function renderSection(section) {
    const path = section.dataset.markdown;
    try {
        const markdown = await fetchText(path);
        section.innerHTML = marked.parse(markdown, { mangle: false, headerIds: false });
    } catch (error) {
        const fallback = document.createElement('p');
        const link = document.createElement('a');
        link.href = path;
        link.textContent = 'Open the content file';
        fallback.append('This section could not be loaded. ', link, '.');
        section.replaceChildren(fallback);
        console.warn('Could not render a content section.', error);
    }
}

const initialHash = window.location.hash;
const sections = Array.from(document.querySelectorAll('[data-markdown]'));
Promise.all([loadConfig(), ...sections.map(renderSection)]).then(() => {
    // Content loaded above a section can move the target of a direct link.
    if (initialHash && window.location.hash === initialHash) {
        document.getElementById(initialHash.slice(1))?.scrollIntoView();
    }
});
