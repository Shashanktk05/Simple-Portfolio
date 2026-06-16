function init3DCards() {
  const containers = document.querySelectorAll(".card-container");

  containers.forEach((container) => {
    const card = container.querySelector(".card-body");
    if (!card) return;
    
    const items = card.querySelectorAll(".card-item");

    container.addEventListener("mouseenter", () => {
      card.style.transition = "none";
      items.forEach((item) => {
        item.style.transition = "transform 0.1s ease";
        const tz = item.getAttribute("data-tz") || "50";
        item.style.transform = `translateZ(${tz}px)`;
      });
    });

    container.addEventListener("mousemove", (e) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation based on cursor distance from center
      const rotateX = ((y - centerY) / centerY) * -15; // Max 15 degrees
      const rotateY = ((x - centerX) / centerX) * 15;
      
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    container.addEventListener("mouseleave", () => {
      card.style.transition = "transform 0.5s ease";
      card.style.transform = "rotateX(0deg) rotateY(0deg)";
      
      items.forEach((item) => {
        item.style.transition = "transform 0.5s ease";
        item.style.transform = "translateZ(0px)";
      });
    });
  });
}
