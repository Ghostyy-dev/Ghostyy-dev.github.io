import {marked} from 'https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js';

async function fetchRepositories(username) {
    const url = `https://api.github.com/users/${username}/repos?per_page=100`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`GitHub API error:${response.statusText}`);
    }

    return await response.json();
}

async function fetchFile(username, repository, filepath, branch = "main") {
    const url = `https://api.github.com/repos/${username}/${repository}/contents/${filepath}` + `?ref=${branch}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`GitHub API error:${response.statusText}`);
    }

    const file = await response.json();

    return {
        name: file.name,
        content: atob(file.content.replace(/\n/g, "")),
        url: file.html_url,
    };
}


async function fetchPreviews(username) {

    const previews =[];

    const repositories = await fetchRepositories(username);

    for (let repository of repositories) {

        let preview = await fetchFile(username, repository.name, 'preview.md');

        const html = marked.parse(preview.content);

        previews.push( {name: repository.name,content: html});

    }

    return previews;
}

async function constructProjects(username) {
    const container = document.querySelector(".projects");

    const previews = await fetchPreviews(username);

    for (let preview of previews) {

        const project = document.createElement("article");
        project.classList.add("project");

        const title = document.createElement("h3");
        title.classList.add("project-title");
        title.textContent = preview.name;

        const description = document.createElement("p");
        description.classList.add("project-description");
        description.innerHTML = preview.content;

        const links = document.createElement("div");
        links.classList.add("project-links");

        const githubLink = document.createElement("a");
        githubLink.classList.add("btn-pill");
        githubLink.href = preview.github || `https://github.com/${username}/${preview.name}`;
        githubLink.textContent = "View on GitHub";

        links.appendChild(githubLink);

        project.appendChild(title);
        project.appendChild(description);
        project.appendChild(links);

        container.appendChild(project);
    }

}


async function main(username) {
    constructProjects(username);
}

main('Ghostyy-dev');

