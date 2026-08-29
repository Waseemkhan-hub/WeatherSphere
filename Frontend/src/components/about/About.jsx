import './About.css';

export default function About() {
  return (
    <section className="wx-about" id="about">
      <div className="wx-about__card">
        <p className="wx-eyebrow">About this project</p>
        <h2>Built for the PM Accelerator technical assessment</h2>
        <p className="wx-about__body">
          WeatherSphere is a weather and travel intelligence dashboard built for the
          Product Manager Accelerator (PM Accelerator) AI Engineer Intern technical
          assessment. It pairs live conditions and a seven-day forecast with air
          quality data and a saved-trips workspace backed by a SQL Server database,
          so a traveler can check, store, and revisit weather for anywhere they're
          headed.
        </p>
        <p className="wx-about__body">
          Product Manager Accelerator helps early-career product managers build
          real, portfolio-ready projects like this one under structured mentorship.
        </p>
        <div className="wx-about__footer">
          <span className="wx-about__credit">Developed by Muhammad Waseem</span>
        </div>
      </div>
    </section>
  );
}
