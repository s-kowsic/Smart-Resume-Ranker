import streamlit as st
import os
import uuid
import base64
from resume_matcher import extract_text_from_pdf, rank_resumes

# Make sure 'resumes/' folder exists
os.makedirs("resumes", exist_ok=True)

st.title("📄 Smart Resume Ranker")
st.markdown("Upload PDF resumes and enter a job description to rank candidates using AI!")

job_desc = st.text_area("🔍 Enter Job Description")

uploaded_files = st.file_uploader("📁 Upload PDF Resumes", type=["pdf"], accept_multiple_files=True)

if st.button("🚀 Rank Resumes") and uploaded_files and job_desc:
    resume_texts = []
    file_names = []
    saved_paths = []

    for file in uploaded_files:
        unique_name = f"{uuid.uuid4().hex[:8]}_{file.name}"
        file_path = os.path.join("resumes", unique_name)

        with open(file_path, "wb") as f:
            f.write(file.read())

        with open(file_path, "rb") as f:
            text = extract_text_from_pdf(f)
            resume_texts.append(text)
            file_names.append(file.name)
            saved_paths.append(file_path)

    scores = rank_resumes(job_desc, resume_texts)
    ranked = sorted(zip(file_names, scores, saved_paths), key=lambda x: x[1], reverse=True)

    st.subheader("🏆 Top 3 Matching Resumes")
    for i, (name, score, path) in enumerate(ranked[:3]):
        st.markdown(f"### {i+1}. {name} — Match Score: `{score:.2f}`")

        # Read and encode PDF for inline viewing
        with open(path, "rb") as pdf_file:
            base64_pdf = base64.b64encode(pdf_file.read()).decode("utf-8")

        pdf_display = f"""
        <iframe src="data:application/pdf;base64,{base64_pdf}" 
                width="100%" height="500" type="application/pdf"></iframe>
        """

        st.markdown(pdf_display, unsafe_allow_html=True)
