const params = new URLSearchParams(window.location.search);
const projectId = params.get("id");

fetch("./projects.json")
  .then((response) => {
    if (!response.ok) throw new Error("Could not load project.");
    return response.json();
  })
  .then((projects) => {
    const project = projects.find((item) => item.id === projectId);
    if (!project) {
      document.querySelector("#project-name").textContent = "Project not found";
      document.querySelector("#project-description").textContent = "";
      return;
    }

    document.title = `${project.name} — Alex Trunkvalter`;
    document.querySelector("#project-name").textContent = project.name;
    document.querySelector("#project-description").textContent = project.description;

    if (project.image) {
      const image = document.querySelector("#project-image");
      image.style.background = `center / cover no-repeat url("${project.image}")`;
    }
  })
  .catch((error) => {
    console.error(error);
  });
