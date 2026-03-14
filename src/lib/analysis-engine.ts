// SkillBridge AI — Mock Analysis Engine
// Extracts skills from resume text and matches against role profiles

export interface Skill {
  name: string;
  category: string;
  level: number; // 0-100
}

export interface RoleMatch {
  id: string;
  title: string;
  matchScore: number;
  criticalGaps: number;
  skills: SkillAssessment[];
  roadmap: RoadmapWeek[];
}

export interface SkillAssessment {
  name: string;
  userLevel: number;
  requiredLevel: number;
  gap: number;
  category: string;
}

export interface RoadmapWeek {
  week: number;
  title: string;
  focus: string;
  tasks: RoadmapTask[];
  estimatedHoursPerDay: number;
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  resource?: string;
  resourceUrl?: string;
  matchImpact: number; // percentage points gained
  completed: boolean;
}

const SKILL_KEYWORDS: Record<string, string[]> = {
  Python: ["python", "pandas", "numpy", "scipy", "jupyter", "flask", "django", "fastapi"],
  SQL: ["sql", "mysql", "postgresql", "postgres", "sqlite", "database", "queries", "joins"],
  "Machine Learning": ["machine learning", "ml", "scikit-learn", "sklearn", "classification", "regression", "random forest", "xgboost", "gradient boosting"],
  "Deep Learning": ["deep learning", "neural network", "tensorflow", "pytorch", "keras", "cnn", "rnn", "lstm", "transformer"],
  Statistics: ["statistics", "statistical", "hypothesis testing", "a/b testing", "bayesian", "probability", "regression analysis", "anova"],
  "Data Visualization": ["visualization", "matplotlib", "seaborn", "plotly", "tableau", "power bi", "d3.js", "dashboard"],
  R: ["r programming", "r language", "rstudio", "tidyverse", "ggplot", "dplyr", "shiny"],
  "Feature Engineering": ["feature engineering", "feature selection", "feature extraction", "dimensionality reduction", "pca"],
  NLP: ["nlp", "natural language processing", "text mining", "sentiment analysis", "tokenization", "bert", "gpt", "llm", "large language model"],
  "Cloud Platforms": ["aws", "azure", "gcp", "google cloud", "amazon web services", "cloud computing", "sagemaker", "ec2", "s3"],
  Docker: ["docker", "containerization", "kubernetes", "k8s", "container"],
  Git: ["git", "github", "gitlab", "version control", "ci/cd", "devops"],
  "Data Engineering": ["etl", "data pipeline", "airflow", "spark", "kafka", "data warehouse", "snowflake", "databricks"],
  JavaScript: ["javascript", "typescript", "react", "node.js", "next.js", "vue", "angular"],
  "API Development": ["rest", "api", "graphql", "microservices", "fastapi", "express"],
  MLOps: ["mlops", "ml pipeline", "model deployment", "model monitoring", "mlflow", "kubeflow", "model serving"],
  "Computer Vision": ["computer vision", "opencv", "image processing", "object detection", "yolo", "image classification"],
  "Big Data": ["big data", "hadoop", "spark", "hive", "presto", "distributed computing"],
};

const ROLE_PROFILES: Record<string, { skills: Record<string, number>; description: string }> = {
  "Data Scientist": {
    description: "Analyze complex datasets. Build predictive models. Drive business decisions.",
    skills: {
      Python: 90, SQL: 85, "Machine Learning": 90, Statistics: 90, "Data Visualization": 80,
      "Deep Learning": 70, R: 50, "Feature Engineering": 80, NLP: 60, "Cloud Platforms": 50,
      Git: 70, "Big Data": 50,
    },
  },
  "ML Engineer": {
    description: "Design and deploy production ML systems at scale.",
    skills: {
      Python: 95, SQL: 70, "Machine Learning": 95, "Deep Learning": 85, Docker: 80,
      "Cloud Platforms": 85, Git: 85, MLOps: 90, "API Development": 75, "Data Engineering": 70,
      "Feature Engineering": 75, "Big Data": 60,
    },
  },
  "MLOps Engineer": {
    description: "Bridge ML research and production. Automate model lifecycle.",
    skills: {
      Python: 85, Docker: 95, "Cloud Platforms": 95, Git: 90, MLOps: 95,
      "Machine Learning": 70, "API Development": 80, "Data Engineering": 80,
      "Big Data": 65, SQL: 60,
    },
  },
  "Full Stack Developer": {
    description: "Build end-to-end web applications. Frontend + Backend + Database.",
    skills: {
      JavaScript: 95, Python: 70, SQL: 85, Git: 90, Docker: 70,
      "API Development": 90, "Cloud Platforms": 70, "Data Visualization": 60,
    },
  },
  "Data Engineer": {
    description: "Build and maintain data infrastructure. ETL pipelines at scale.",
    skills: {
      Python: 85, SQL: 95, "Data Engineering": 95, "Cloud Platforms": 90, Docker: 80,
      Git: 85, "Big Data": 90, "API Development": 60,
    },
  },
  "AI Research Scientist": {
    description: "Push boundaries of AI. Publish papers. Build novel architectures.",
    skills: {
      Python: 95, "Deep Learning": 95, "Machine Learning": 95, Statistics: 90,
      NLP: 80, "Computer Vision": 80, "Feature Engineering": 75, R: 40,
    },
  },
  "Data Analyst": {
    description: "Transform raw data into actionable business insights.",
    skills: {
      SQL: 95, Python: 70, Statistics: 80, "Data Visualization": 95,
      R: 50, "Machine Learning": 40, Git: 50,
    },
  },
};

export function extractSkills(resumeText: string): Skill[] {
  const text = resumeText.toLowerCase();
  const skills: Skill[] = [];

  for (const [skillName, keywords] of Object.entries(SKILL_KEYWORDS)) {
    const matchCount = keywords.filter(kw => text.includes(kw)).length;
    if (matchCount > 0) {
      // More keyword matches = higher proficiency estimate
      const mentionBoost = Math.min((text.split(keywords[0]).length - 1) * 5, 20);
      const level = Math.min(Math.round((matchCount / keywords.length) * 70 + mentionBoost + Math.random() * 15), 100);
      skills.push({ name: skillName, category: getCategoryForSkill(skillName), level });
    }
  }

  return skills;
}

function getCategoryForSkill(skill: string): string {
  const categories: Record<string, string[]> = {
    "Programming": ["Python", "R", "JavaScript"],
    "Data & ML": ["Machine Learning", "Deep Learning", "Statistics", "NLP", "Computer Vision", "Feature Engineering"],
    "Infrastructure": ["Docker", "Cloud Platforms", "Git", "MLOps"],
    "Data": ["SQL", "Data Engineering", "Big Data", "Data Visualization"],
    "Development": ["API Development"],
  };
  for (const [cat, skills] of Object.entries(categories)) {
    if (skills.includes(skill)) return cat;
  }
  return "Other";
}

export function matchRoles(userSkills: Skill[]): RoleMatch[] {
  const userSkillMap = new Map(userSkills.map(s => [s.name, s.level]));
  const matches: RoleMatch[] = [];

  for (const [roleTitle, profile] of Object.entries(ROLE_PROFILES)) {
    const assessments: SkillAssessment[] = [];
    let totalWeight = 0;
    let totalScore = 0;

    for (const [skill, required] of Object.entries(profile.skills)) {
      const userLevel = userSkillMap.get(skill) || 0;
      const weight = required; // Higher required = more important
      const coverage = Math.min(userLevel / required, 1);
      totalWeight += weight;
      totalScore += coverage * weight;

      assessments.push({
        name: skill,
        userLevel,
        requiredLevel: required,
        gap: Math.max(required - userLevel, 0),
        category: getCategoryForSkill(skill),
      });
    }

    const matchScore = Math.round((totalScore / totalWeight) * 100);
    const criticalGaps = assessments.filter(a => a.gap > 30).length;

    // Sort skills: biggest gaps first
    assessments.sort((a, b) => b.gap - a.gap);

    matches.push({
      id: roleTitle.toLowerCase().replace(/\s+/g, "-"),
      title: roleTitle,
      matchScore,
      criticalGaps,
      skills: assessments,
      roadmap: generateRoadmap(assessments, roleTitle),
    });
  }

  // Sort by match score descending
  matches.sort((a, b) => b.matchScore - a.matchScore);
  return matches.slice(0, 5);
}

function generateRoadmap(skills: SkillAssessment[], role: string): RoadmapWeek[] {
  const gaps = skills.filter(s => s.gap > 10).sort((a, b) => b.gap - a.gap);
  const weeks: RoadmapWeek[] = [];

  const resources: Record<string, { name: string; url: string }[]> = {
    Python: [
      { name: "Python for Data Science — freeCodeCamp", url: "https://www.youtube.com/watch?v=LHBE6Q9XlzI" },
      { name: "Automate the Boring Stuff", url: "https://automatetheboringstuff.com/" },
    ],
    SQL: [
      { name: "SQL Tutorial — Mode Analytics", url: "https://mode.com/sql-tutorial/" },
      { name: "SQLBolt Interactive", url: "https://sqlbolt.com/" },
    ],
    "Machine Learning": [
      { name: "Andrew Ng ML Course — Coursera", url: "https://www.coursera.org/learn/machine-learning" },
      { name: "fast.ai Practical ML", url: "https://course.fast.ai/" },
    ],
    "Deep Learning": [
      { name: "fast.ai Deep Learning", url: "https://course.fast.ai/" },
      { name: "3Blue1Brown Neural Networks", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi" },
    ],
    Statistics: [
      { name: "Khan Academy Statistics", url: "https://www.khanacademy.org/math/statistics-probability" },
      { name: "StatQuest YouTube", url: "https://www.youtube.com/user/joshstarmer" },
    ],
    R: [
      { name: "R for Data Science (Free Book)", url: "https://r4ds.had.co.nz/" },
      { name: "Swirl — Learn R in R", url: "https://swirlstats.com/" },
    ],
    "Feature Engineering": [
      { name: "Feature Engineering for ML — Kaggle", url: "https://www.kaggle.com/learn/feature-engineering" },
    ],
    "Data Visualization": [
      { name: "Storytelling with Data", url: "https://www.storytellingwithdata.com/" },
    ],
    Docker: [
      { name: "Docker Getting Started", url: "https://docs.docker.com/get-started/" },
    ],
    "Cloud Platforms": [
      { name: "AWS Free Tier Labs", url: "https://aws.amazon.com/free/" },
    ],
    NLP: [
      { name: "Hugging Face NLP Course", url: "https://huggingface.co/learn/nlp-course" },
    ],
    Git: [
      { name: "Git Branching Interactive", url: "https://learngitbranching.js.org/" },
    ],
    MLOps: [
      { name: "MLOps Zoomcamp — DataTalks", url: "https://github.com/DataTalksClub/mlops-zoomcamp" },
    ],
    "Data Engineering": [
      { name: "Data Engineering Zoomcamp", url: "https://github.com/DataTalksClub/data-engineering-zoomcamp" },
    ],
    JavaScript: [
      { name: "The Odin Project", url: "https://www.theodinproject.com/" },
    ],
    "API Development": [
      { name: "FastAPI Tutorial", url: "https://fastapi.tiangolo.com/tutorial/" },
    ],
    "Computer Vision": [
      { name: "OpenCV Python Tutorial", url: "https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html" },
    ],
    "Big Data": [
      { name: "Spark by Examples", url: "https://sparkbyexamples.com/" },
    ],
  };

  // Distribute gaps across 4 weeks
  const weeksCount = 4;
  const gapsPerWeek = Math.ceil(gaps.length / weeksCount);

  for (let w = 0; w < weeksCount; w++) {
    const weekGaps = gaps.slice(w * gapsPerWeek, (w + 1) * gapsPerWeek);
    if (weekGaps.length === 0) break;

    const focus = weekGaps.map(g => g.name).join(" & ");
    const tasks: RoadmapTask[] = weekGaps.flatMap((g, gi) => {
      const res = resources[g.name] || [];
      const impact = Math.round(g.gap / 5);
      return [
        {
          id: `w${w}-${gi}-learn`,
          title: `Study ${g.name} fundamentals`,
          description: `Focus on core concepts. Current level: ${g.userLevel}%, target: ${g.requiredLevel}%.`,
          resource: res[0]?.name,
          resourceUrl: res[0]?.url,
          matchImpact: impact,
          completed: false,
        },
        {
          id: `w${w}-${gi}-practice`,
          title: `Practice ${g.name} with exercises`,
          description: `Hands-on coding exercises and mini-projects.`,
          resource: res[1]?.name,
          resourceUrl: res[1]?.url,
          matchImpact: Math.round(impact * 0.7),
          completed: false,
        },
      ];
    });

    const weekTitles = [
      "Foundation Building",
      "Core Skill Development",
      "Advanced Techniques",
      "Integration & Capstone Project",
    ];

    weeks.push({
      week: w + 1,
      title: weekTitles[w] || `Week ${w + 1}`,
      focus,
      tasks,
      estimatedHoursPerDay: w < 2 ? 2 : 3,
    });
  }

  // Always add capstone to week 4
  if (weeks.length > 0) {
    const lastWeek = weeks[weeks.length - 1];
    lastWeek.tasks.push({
      id: `capstone`,
      title: `Build end-to-end ${role} project`,
      description: `Apply all skills to a portfolio-worthy project. Document on GitHub.`,
      resource: "Kaggle Competitions",
      resourceUrl: "https://www.kaggle.com/competitions",
      matchImpact: 8,
      completed: false,
    });
  }

  return weeks;
}

// Simulate async analysis with progressive updates
export async function analyzeResume(
  text: string,
  onProgress: (message: string, progress: number) => void
): Promise<{ skills: Skill[]; roles: RoleMatch[] }> {
  const steps = [
    { msg: "> Parsing resume content...", delay: 400 },
    { msg: "> Tokenizing text blocks...", delay: 300 },
  ];

  let progress = 0;
  for (const step of steps) {
    onProgress(step.msg, progress);
    await delay(step.delay);
    progress += 10;
  }

  const skills = extractSkills(text);

  for (const skill of skills.slice(0, 8)) {
    onProgress(`> Found: ${skill.name} (${skill.level}%)`, progress);
    await delay(150 + Math.random() * 200);
    progress += 5;
  }

  if (skills.length > 8) {
    onProgress(`> ...and ${skills.length - 8} more skills identified`, progress);
    await delay(200);
  }

  onProgress("> Matching against role profiles...", 70);
  await delay(500);

  const roles = matchRoles(skills);

  for (const role of roles.slice(0, 3)) {
    onProgress(`> ${role.title}: ${role.matchScore}% match`, 75);
    await delay(200);
  }

  onProgress("> Generating 30-day roadmaps...", 85);
  await delay(600);

  onProgress("> Calculating gap severity...", 92);
  await delay(300);

  onProgress("> Analysis complete.", 100);
  await delay(200);

  return { skills, roles };
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
