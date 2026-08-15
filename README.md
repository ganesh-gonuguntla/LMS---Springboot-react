# LMS Portal - Learning Management System

LMS Portal is a full-stack Learning Management System (LMS) designed for schools and classrooms to track student attendance and manage assignments. It features a beautiful, clean UI built with React.js (Vite) and a robust backend built with Spring Boot (Java) and MySQL.

This repository is fully containerized using Docker, allowing you to build and spin up the entire application (Database, Backend, and Frontend) with a single command.

---

## Key Features

### 👨‍🏫 Teacher Portal
* **Daily Attendance Sheet**: Take daily attendance (Present, Late, Absent) with immediate metric updates and backward modifications.
* **Assignment Manager**: Create homework assignments with specific titles, descriptions, due dates, and student submission formats (text, PDF, image).
* **Reference Material Uploads**: Upload study guides or question sheets directly. Files are stored and rendered using Base64 streams.
* **Homework Submissions Directory**: View student homework status (`Submitted` vs `Pending`), check text responses, or click to open/download submitted student documents (PDFs, images) directly in the browser.

### 🧑‍🎓 Student Portal
* **Progress Ring**: View visual indicators of overall attendance records marked by the instructor.
* **Active Homework List**: View assignment descriptions and download reference documents uploaded by the teacher.
* **Dynamic Submissions Area**: Submit answers. The portal dynamically switches inputs between a text editor and a file picker (which restricts formats like `.pdf` or image files) depending on the teacher's specifications.

---

## Tech Stack & Architecture

* **Frontend**: React.js, Vite, Vanilla CSS (designed with soft greens, snow whites, and warm brown tones).
* **Backend**: Spring Boot 3.3, Hibernate, JPA, Spring Security (providing access controls and endpoint security).
* **Database**: MySQL 8.0 (configured with automatic DDL schema updates and a persistent Docker volume).
* **DevOps**: Docker, Docker Compose.

---

## How to Run Using Docker

### Prerequisites
Make sure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running on your system.

### Step 1: Open a Terminal
Navigate to the root directory of the project:
```bash
cd LMS
```

### Step 2: Build and Run Services
Run the following Docker Compose command to build and launch all containers in detached mode:
```bash
docker compose up --build -d
```
*Docker will automatically download the necessary Maven, Node, and MySQL base images, compile the Java code into a runnable JAR, compile the React build files, configure the Nginx web server, and link everything under a shared network.*

### Step 3: Access the Applications
Once the containers are successfully launched, open your browser and visit:
* 🌐 **Frontend URL**: [http://localhost:5173](http://localhost:5173) (served via Nginx)
* ⚙️ **Backend API**: [http://localhost:8080/api/v1](http://localhost:8080/api/v1)
* 🗄️ **Database Port**: Connected to host port `3307` (mapped internally to `3306` in the container).

---

## Database Configuration Details
* **Host Access**: If you want to connect a database GUI (like DBeaver or MySQL Workbench) from your host machine, use port `3307` with username `root` and password `Ganesh@#2006`.
* **Database Auto-Creation**: The database is named `lms_db` and is automatically created on startup if it does not exist.
* **Persistence**: Student details, logs, and homework documents persist between container restarts using a named Docker volume (`mysql-data`).

---

## Helpful Commands

* **View Logs**:
  ```bash
  docker compose logs -f
  ```
* **View Container Status**:
  ```bash
  docker compose ps
  ```
* **Stop Services**:
  ```bash
  docker compose down
  ```
