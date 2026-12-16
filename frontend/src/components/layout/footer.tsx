import "./footer.css";

export default function Footer() {
  return (
    <footer class="app-footer">
      <span>
        © {new Date().getFullYear()}{" "}
        <a
          href="https://www.algorisys.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Algorisys Technologies
        </a>
      </span>
      <span aria-hidden="true">·</span>
      <a
        href="https://x.com/rajeshpillai"
        target="_blank"
        rel="noopener noreferrer"
      >
        @rajeshpillai
      </a>
      <span aria-hidden="true">·</span>
      <span>
        Built with love <span aria-hidden="true">❤️</span> by{" "}
        <a
          href="https://github.com/rajeshpillai"
          target="_blank"
          rel="noopener noreferrer"
        >
          Rajesh Pillai
        </a>{" "}
        and AI
      </span>
    </footer>
  );
}
