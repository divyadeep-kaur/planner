// January 2027 daily learning plan (from the PDF).
const JANUARY = {
 "2027-01-01": {
  "ai": "Python refresh: functions, data structures, comprehensions",
  "dsa": "Q1 Two Sum; Q2 Contains Duplicate",
  "ops": "DevOps orientation: what DevOps is; SDLC and CI/CD overview"
 },
 "2027-01-02": {
  "ai": "Python refresh: modules, exceptions, file handling",
  "dsa": "Q3 Valid Anagram; Q4 Group Anagrams",
  "ops": "Linux basics: filesystem, paths, pwd, ls, cd"
 },
 "2027-01-03": {
  "ai": "NumPy: arrays, shape, dtype, indexing",
  "dsa": "Q5 Product of Array Except Self; Q6 Top K Frequent Elements",
  "ops": "Linux commands: mkdir, touch, cp, mv, rm; practise safely"
 },
 "2027-01-04": {
  "ai": "NumPy: slicing, broadcasting, vectorization",
  "dsa": "Q7 Subarray Sum Equals K; Q8 Longest Consecutive Sequence",
  "ops": "Linux permissions: chmod, chown, read/write/execute"
 },
 "2027-01-05": {
  "ai": "Pandas: Series, DataFrames, loading CSV",
  "dsa": "Q9 Best Time to Buy and Sell Stock; Q10 Maximum Subarray",
  "ops": "Git basics: init, status, add, commit, log"
 },
 "2027-01-06": {
  "ai": "Pandas: filtering, missing values, groupby",
  "dsa": "Review DSA Q1–Q10; re-solve without notes",
  "ops": "Git branches: branch, switch, merge; resolve a simple conflict"
 },
 "2027-01-07": {
  "ai": "Weekly consolidation: Python + NumPy + Pandas mini exercise",
  "dsa": "DSA checkpoint: write patterns and complexity notes for Q1–Q10",
  "ops": "Weekly review; make a GitHub repository for your learning notes"
 },
 "2027-01-08": {
  "ai": "ML foundations: supervised vs. unsupervised learning",
  "dsa": "Q11 Binary Search; Q12 Search in Rotated Sorted Array",
  "ops": "Networking for DevOps: IP, DNS, ports, HTTP/HTTPS"
 },
 "2027-01-09": {
  "ai": "ML workflow: features, labels, train/test split",
  "dsa": "Q13 Koko Eating Bananas; Q14 Find First and Last Position",
  "ops": "Linux processes: ps, top, kill; environment variables"
 },
 "2027-01-10": {
  "ai": "Data preparation: categorical and numerical features",
  "dsa": "Q15 Merge Intervals; Q16 Sort Colors",
  "ops": "Shell scripting: variables, commands, simple .sh script"
 },
 "2027-01-11": {
  "ai": "Regression: linear regression intuition and use cases",
  "dsa": "Q17 Valid Palindrome; Q18 Longest Substring Without Repeating Characters",
  "ops": "GitHub workflow: push, pull, clone, README, issues"
 },
 "2027-01-12": {
  "ai": "Regression: fit a simple model with scikit-learn",
  "dsa": "Q19 Maximum Product Subarray; Q20 3Sum",
  "ops": "Docker concepts: image, container, registry, Dockerfile"
 },
 "2027-01-13": {
  "ai": "Classification: logistic regression and classification metrics",
  "dsa": "Review DSA Q11–Q20; redo the two hardest",
  "ops": "Docker: write a basic Dockerfile for a tiny Python app"
 },
 "2027-01-14": {
  "ai": "Classification: decision trees and overfitting",
  "dsa": "DSA mixed practice: 2 timed problems from Q1–Q20",
  "ops": "Build and run a local Docker image; inspect logs"
 },
 "2027-01-15": {
  "ai": "Model evaluation: accuracy, precision, recall, F1",
  "dsa": "Q21 Reverse Linked List; Q22 Linked List Cycle",
  "ops": "Docker Compose: why multi-container apps need orchestration"
 },
 "2027-01-16": {
  "ai": "Model evaluation: confusion matrix and cross-validation",
  "dsa": "Q23 Merge Two Sorted Lists; Q24 Remove Nth Node From End",
  "ops": "CI/CD concepts: pipeline stages, build, test, deploy"
 },
 "2027-01-17": {
  "ai": "Feature scaling and preprocessing pipelines",
  "dsa": "Q25 Valid Parentheses; Q26 Min Stack",
  "ops": "GitHub Actions: understand workflow YAML and triggers"
 },
 "2027-01-18": {
  "ai": "Unsupervised learning: clustering and K-means",
  "dsa": "Q27 Daily Temperatures; Q28 Next Greater Element",
  "ops": "Create a simple CI workflow to run a basic test"
 },
 "2027-01-19": {
  "ai": "Unsupervised learning: PCA intuition; when to use it",
  "dsa": "Q29 Implement Queue Using Stacks; Q30 Evaluate Reverse Polish Notation",
  "ops": "Deployment basics: hosting, environment variables, secrets"
 },
 "2027-01-20": {
  "ai": "ML mini-project: choose a small tabular dataset and define the problem",
  "dsa": "Review DSA Q21–Q30; re-solve weak questions",
  "ops": "Deploy a simple static or Python demo; document the steps"
 },
 "2027-01-21": {
  "ai": "ML mini-project: clean data and perform exploratory analysis",
  "dsa": "Q31 Binary Tree Level Order Traversal; Q32 Maximum Depth of Binary Tree",
  "ops": "Cloud basics: compute, storage, networking; map them to deployment"
 },
 "2027-01-22": {
  "ai": "ML mini-project: build a baseline model",
  "dsa": "Q33 Validate Binary Search Tree; Q34 Lowest Common Ancestor of a BST",
  "ops": "Monitoring basics: logs, metrics, alerts; why they matter"
 },
 "2027-01-23": {
  "ai": "ML mini-project: evaluate and improve the model",
  "dsa": "Q35 Number of Islands; Q36 Shortest Path in Binary Matrix",
  "ops": "Security basics: secrets, least privilege, dependency updates"
 },
 "2027-01-24": {
  "ai": "ML mini-project: save model and create prediction script",
  "dsa": "Q37 Climbing Stairs; Q38 Coin Change",
  "ops": "Connect deployment concepts to your project architecture"
 },
 "2027-01-25": {
  "ai": "ML mini-project: create a simple API or demo interface",
  "dsa": "Review DSA Q31–Q38; trace solutions and complexity",
  "ops": "Read about Supabase auth, sessions, and secure configuration"
 },
 "2027-01-26": {
  "ai": "ML mini-project: test end-to-end and fix bugs",
  "dsa": "Q39 Longest Common Subsequence; Q40 Kth Largest Element in an Array",
  "ops": "Security study: 2FA, secure cookies, session expiry"
 },
 "2027-01-27": {
  "ai": "ML mini-project: write README, setup steps, limitations",
  "dsa": "DSA full review: arrays, hashing, two pointers, binary search",
  "ops": "Security study: session hijacking and defensive measures"
 },
 "2027-01-28": {
  "ai": "Project polish: screenshots, clean repository, GitHub push",
  "dsa": "Timed DSA set: 3 mixed questions; review mistakes",
  "ops": "Open-source prep: find 3 projects and inspect contribution guides"
 },
 "2027-01-29": {
  "ai": "ML/AI recap: explain the project and key ML concepts aloud",
  "dsa": "Re-solve 5 previously difficult DSA questions",
  "ops": "Open-source prep: make one documentation or typo-level practice contribution locally"
 },
 "2027-01-30": {
  "ai": "January review: what you learned, gaps, next ML topic",
  "dsa": "DSA audit: mark all 40 attempted / understood / needs revision",
  "ops": "DevOps recap: explain Git, Linux, Docker, CI/CD, deployment"
 },
 "2027-01-31": {
  "ai": "Next-month planning: choose February ML milestone and project extension",
  "dsa": "DSA final checkpoint: select 5 patterns to revise in February",
  "ops": "Open-source roadmap: shortlist 1–2 organisations; note next steps. Then answer your reflection in Goals > Weekly review"
 }
};
