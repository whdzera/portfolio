import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["tabs", "lineNumbers", "codeContent", "currentFile"];

  connect() {
    // Initial state
    this.openTabs = [];
    this.activeTab = null;
    this.files = this.defineFiles();

    // Initialize first file
    this.showFile("hello");
    this.setupStars();
  }

  setupStars() {
    const starsContainer = document.getElementById("stars");
    for (let i = 0; i < 100; i++) {
      const star = document.createElement("div");
      star.className = "star";
      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.animationDelay = Math.random() * 3 + "s";
      starsContainer.appendChild(star);
    }
  }

  // Update showFile to accept event parameter
  showFile(event) {
    // If called from button click, get filename from dataset
    const fileName = event.target ? event.target.dataset.file : event;

    const file = this.files[fileName];
    if (!file) return;

    // Add tab if not exists
    if (!this.openTabs.includes(fileName)) {
      this.openTabs.push(fileName);
      this.renderTabs();
    }

    // Set active tab
    this.activeTab = fileName;
    this.renderTabs();
    this.renderContent(file);
  }

  setActiveTab(event) {
    const fileName = event.currentTarget.dataset.file;
    this.activeTab = fileName;
    this.renderTabs();
    this.renderContent(this.files[fileName]);
  }

  closeTab(event) {
    event.stopPropagation();
    const fileName = event.currentTarget.dataset.file;
    this.openTabs = this.openTabs.filter((tab) => tab !== fileName);

    if (this.activeTab === fileName) {
      this.activeTab = this.openTabs[this.openTabs.length - 1] || null;
    }

    if (this.openTabs.length === 0) {
      this.tabsTarget.innerHTML = "";
      this.lineNumbersTarget.innerHTML = "";
      this.codeContentTarget.innerHTML =
        '<div class="text-gray-500 p-4">No file open</div>';
      this.currentFileTarget.textContent = "No file";
    } else {
      this.renderTabs();
      if (this.activeTab) {
        this.renderContent(this.files[this.activeTab]);
      }
    }
  }

  renderTabs() {
    this.tabsTarget.innerHTML = this.openTabs
      .map((fileName) => {
        const file = this.files[fileName];
        const isActive = fileName === this.activeTab;
        return `
          <div class="tab ${
            isActive ? "active" : ""
          } flex items-center gap-2 px-4 py-2 text-xs border-r border-soft cursor-pointer hover:bg-[#4E5254] transition-colors" data-action="click->ide#setActiveTab" data-file="${fileName}">
            <span>${file.lang}</span>
            <span class="text-gray-300">${file.name}</span>
            <button class="ml-2 text-gray-500 hover:text-gray-200" data-action="click->ide#closeTab" data-file="${fileName}" title="Close">✕</button>
          </div>
        `;
      })
      .join("");
  }

  renderContent(file) {
    const lines = file.content.split("\n");
    this.lineNumbersTarget.innerHTML = lines
      .map((_, i) => `<div>${i + 1}</div>`)
      .join("");
    this.codeContentTarget.innerHTML = `<pre class="code-line">${this.highlightCode(
      file.content,
      file.name
    )}</pre>`;
    this.currentFileTarget.textContent = file.name;
  }

  highlightCode(code, fileName) {
    let highlighted = code.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    if (fileName.endsWith(".py")) {
      highlighted = highlighted
        .replace(
          /\b(def|class|if|else|elif|return|import|from|for|while|in|print)\b/g,
          '<span style="color:#CC7832">$1</span>'
        )
        .replace(
          /\b(True|False|None)\b/g,
          '<span style="color:#6897BB">$1</span>'
        )
        .replace(/(#.*$)/gm, '<span style="color:#808080">$1</span>')
        .replace(/(['"])(.*?)\1/g, '<span style="color:#6A8759">$1$2$1</span>');
    } else if (fileName.endsWith(".rb")) {
      highlighted = highlighted
        .replace(
          /\b(def|class|end|if|else|elsif|return|attr_reader|puts|do|each|each_with_index)\b/g,
          '<span style="color:#CC7832">$1</span>'
        )
        .replace(
          /\b(true|false|nil)\b/g,
          '<span style="color:#6897BB">$1</span>'
        )
        .replace(/(#.*$)/gm, '<span style="color:#808080">$1</span>')
        .replace(/(['"])(.*?)\1/g, '<span style="color:#6A8759">$1$2$1</span>')
        .replace(/(@\w+)/g, '<span style="color:#9876AA">$1</span>')
        .replace(/(:[\w_]+)/g, '<span style="color:#9876AA">$1</span>');
    } else if (fileName.endsWith(".json") || fileName.endsWith(".yml")) {
      highlighted = highlighted
        .replace(/(".*?"):/g, '<span style="color:#9876AA">$1</span>:')
        .replace(/:\s*(".*?")/g, ': <span style="color:#6A8759">$1</span>')
        .replace(/:\s*(\d+)/g, ': <span style="color:#6897BB">$1</span>')
        .replace(
          /:\s*(true|false|null)/g,
          ': <span style="color:#CC7832">$1</span>'
        )
        .replace(/(#.*$)/gm, '<span style="color:#808080">$1</span>');
    }

    return highlighted;
  }

  defineFiles() {
    return {
      hello: {
        name: "hello.rb",
        lang: "🐍",
        color: "purple",
        content: `# Welcome to my portfolio!

def introduce():
    name = "whdzera"
    role = "Ruby Developer"
    passion = "Building elegant web applications"
    
    print(f"Hi! I'm {name}, a {role}.")
    print(f"I'm passionate about {passion}")
    print("Welcome to my interactive portfolio!")
    
    return {
        "name": name,
        "role": role,
        "status": "Available for opportunities"
    }

if __name__ == "__main__":
    introduce()`,
      },
      about: {
        name: "about.rb",
        lang: "💎",
        color: "blue",
        content: `# About Me

class AboutMe
  attr_reader :name, :location, :role, :experience

  def initialize
    @name = "whdzera"
    @location = "Bandung, West Java, ID"
    @role = "Ruby on Rails Developer"
    @experience = "3+ years"
  end

  def introduction
    puts "Hello! I'm #{@name}, based in #{@location}."
    puts "I'm a #{@role} with #{@experience} of experience."
    puts ""
    puts "I love building web applications with Ruby on Rails,"
    puts "creating clean, maintainable code, and solving"
    puts "complex problems with elegant solutions."
  end

  def interests
    [
      "Ruby on Rails Development",
      "API Design & Development",
      "Database Optimization",
      "Test-Driven Development",
      "Open Source Contribution"
    ]
  end
end

me = AboutMe.new
me.introduction`,
      },
      work: {
        name: "work.rb",
        lang: "💎",
        color: "red",
        content: `# Work Experience

class WorkExperience
  def google(start_year:, role:, end_year:)
    return {
      company: "Google",
      role: role,
      period: "#{start_year} - #{end_year}",
      description: [
        "I start from #{start_year} as #{role} on Google Brain,",
        "specially magenta, Tensorflow. In #{end_year}, I made",
        "the difficult decision to leave Google and take a break",
        "from the tech industry altogether. While I valued my",
        "time at Google and the opportunities it provided,",
        "I recognized the importance of maintaining a healthy",
        "work-life balance and taking time to recharge"
      ].join(" ")
    }
  end

  def all_experience
    [
      google(start_year: 2021, role: "Software Engineer", end_year: 2023),
      {
        company: "Startup XYZ",
        role: "Senior Ruby Developer",
        period: "2019 - 2021",
        description: "Built scalable web applications using Ruby on Rails"
      }
    ]
  end
end

experience = WorkExperience.new
puts experience.google(start_year: 2021, role: "Software Engineer", end_year: 2023)`,
      },
      skills: {
        name: "skills.json",
        lang: "📄",
        color: "green",
        content: `{
  "languages": {
    "primary": ["Ruby", "JavaScript", "HTML/CSS"],
    "secondary": ["Python", "SQL"]
  },
  "frameworks": {
    "backend": ["Ruby on Rails", "Sinatra"],
    "frontend": ["Stimulus.js", "Hotwire", "Turbo"],
    "css": ["TailwindCSS", "Bootstrap"]
  },
  "databases": [
    "PostgreSQL",
    "MySQL",
    "Redis",
    "MongoDB"
  ],
  "tools": [
    "Git & GitHub",
    "Docker",
    "RubyMine",
    "VS Code",
    "Heroku",
    "AWS"
  ],
  "practices": [
    "TDD (RSpec, Minitest)",
    "RESTful API Design",
    "Agile/Scrum",
    "Code Review",
    "CI/CD"
  ],
  "soft_skills": [
    "Problem Solving",
    "Team Collaboration",
    "Communication",
    "Adaptability"
  ]
}`,
      },
      projects: {
        name: "projects.rb",
        lang: "💎",
        color: "yellow",
        content: `# My Projects

class Portfolio
  def projects
    [
      {
        name: "E-Commerce Platform",
        tech_stack: ["Rails 7", "Hotwire", "PostgreSQL", "Stripe"],
        description: "Full-stack e-commerce with real-time updates",
        features: [
          "Product management system",
          "Shopping cart & checkout",
          "Payment integration",
          "Admin dashboard"
        ],
        github: "github.com/arfyslowy/ecommerce"
      },
      {
        name: "Task Management API",
        tech_stack: ["Rails API", "JWT", "Sidekiq", "Redis"],
        description: "RESTful API for task management",
        features: [
          "User authentication",
          "Real-time notifications",
          "Background jobs",
          "API documentation"
        ],
        github: "github.com/arfyslowy/task-api"
      },
      {
        name: "Social Media Dashboard",
        tech_stack: ["Rails", "Stimulus", "Tailwind", "PostgreSQL"],
        description: "Analytics dashboard for social media",
        features: [
          "Data visualization",
          "Real-time metrics",
          "Export functionality",
          "Multi-platform support"
        ],
        github: "github.com/arfyslowy/social-dashboard"
      }
    ]
  end

  def showcase
    projects.each_with_index do |project, index|
      puts "\\n#{index + 1}. #{project[:name]}"
      puts "   Stack: #{project[:tech_stack].join(', ')}"
      puts "   #{project[:description]}"
      puts "   Repository: #{project[:github]}"
    end
  end
end

portfolio = Portfolio.new
portfolio.showcase`,
      },
      contact: {
        name: "contact.yml",
        lang: "📧",
        color: "cyan",
        content: `# Contact Information

personal:
  name: whdzera
  role: Ruby on Rails Developer
  location: Bandung, West Java, Indonesia
  availability: Open to opportunities

social_media:
  github: github.com/whdzera
  linkedin: linkedin.com/in/whdzera
  twitter: twitter.com/whdzera
  email: whdzera@example.com

contact_methods:
  - type: email
    value: whdzera@example.com
    preferred: true
    
  - type: linkedin
    value: linkedin.com/in/whdzera
    preferred: true
    
  - type: github
    value: github.com/whdzera
    preferred: false

interests:
  - Ruby on Rails projects
  - Open source collaboration
  - Tech discussions
  - Freelance opportunities

message: |
  Feel free to reach out! I'm always interested in
  discussing new projects, collaboration opportunities,
  or just chatting about Ruby and web development.
  
  Best way to reach me: whdzera@example.com`,
      },
    };
  }
}
