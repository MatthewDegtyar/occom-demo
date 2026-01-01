"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function CourseSectionsPage() {
  const [sections, setSections] = useState([]);
  const [courses, setCourses] = useState([]);
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);

  const loadSections = async () => {
    const res = await fetch(`${API}/course_sections`);
    const data = await res.json();
    setSections(data);
  };

  const loadCourses = async () => {
    const res = await fetch(`${API}/courses`);
    const data = await res.json();
    setCourses(data);
  };

  useEffect(() => {
    loadSections();
    loadCourses();
  }, [limit, offset]);

  return (
    <div style={{ padding: 20 }}>
      <h1>Course Sections ({sections.length})</h1>

      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setOffset(o => Math.max(o - limit, 0))}>Prev</button>
        <button onClick={() => setOffset(o => o + limit)} style={{ marginLeft: 10 }}>
          Next
        </button>
        <span style={{ marginLeft: 15 }}>Offset: {offset}</span>
      </div>

      <table border={1} cellPadding={8} style={{ width: "100%", marginBottom: 40 }}>
        <thead>
          <tr >
            <th>ID</th>
            <th>Course ID</th>
            <th>School</th>
            <th>Section</th>
            <th>Semester</th>
            <th>Year</th>
            <th>Mode</th>
            <th>Credit Hours</th>
          </tr>
        </thead>
        <tbody>
          {sections.map((s: any) => {
            const course = courses.find((c: any) => c.course_id === s.course_id);
            return (
              <tr key={s.section_id}>
                <td>{s.section_id}</td>
                <td>{s.course_id}</td>
                <td>{course?.school_name || ""}</td>
                <td>{s.section_code}</td>
                <td>{s.semester}</td>
                <td>{s.term_year}</td>
                <td>{s.instruction_mode}</td>
                <td>{s.credit_hours}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h1>Courses ({courses.length})</h1>
      <table border={1} cellPadding={8} style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Dept ID</th>
            <th>School</th>
            <th>Course Code</th>
            <th>Level</th>
            <th>Title</th>
            <th>Credit Hours</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c: any) => (
            <tr key={c.course_id}>
              <td>{c.course_id}</td>
              <td>{c.department_id}</td>
              <td>{c.school_name}</td>
              <td>{c.course_code}</td>
              <td>{c.course_level}</td>
              <td>{c.course_title}</td>
              <td>{c.credit_hours}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
