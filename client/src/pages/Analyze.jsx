import React, { useState } from 'react';
import axios from 'axios';
import { Upload, FileText, Image as ImageIcon, CheckCircle, XCircle, Loader2, Wand2, Sparkles, Download, Eye, X } from 'lucide-react';
import ScoreRing from '../components/ScoreRing';

// --- MODAL: DISPLAYS THE AI GENERATED RESUME ---
const ResumePreviewModal = ({ onClose, data }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
    <div className="bg-white w-full max-w-3xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative">
      
      {/* Modal Header */}
      <div className="bg-gray-900 text-white p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
           <Sparkles className="text-yellow-400" size={20} />
           <span className="font-bold">AI Optimized Result</span>
        </div>
        <button onClick={onClose} className="hover:bg-gray-700 p-2 rounded-lg transition"><X size={20} /></button>
      </div>

      {/* Resume Content View */}
      <div className="flex-1 overflow-y-auto p-8 bg-gray-100">
        <div className="bg-white shadow-lg mx-auto max-w-[21cm] min-h-[29.7cm] p-12 text-sm text-gray-800 space-y-6">
          
          <div className="border-b pb-6 text-center">
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wider">OPTIMIZED RESUME PREVIEW</h1>
            <p className="text-xs text-gray-500 mt-2">Generated based on your Job Description</p>
          </div>

          {/* AI REWRITTEN SUMMARY */}
          <div>
            <h2 className="font-bold text-gray-900 border-b-2 border-gray-900 mb-3 uppercase text-xs tracking-widest">Professional Summary</h2>
            <p className="leading-relaxed text-gray-700 whitespace-pre-wrap">
              {data?.professionalSummary || "No summary generated."}
            </p>
          </div>

          {/* SKILLS */}
          <div>
            <h2 className="font-bold text-gray-900 border-b-2 border-gray-900 mb-3 uppercase text-xs tracking-widest">Technical Skills</h2>
            <p className="leading-relaxed text-gray-700 whitespace-pre-wrap">
              {data?.skills || "No skills detected."}
            </p>
          </div>

           {/* AI REWRITTEN PROJECTS */}
           <div>
            <h2 className="font-bold text-gray-900 border-b-2 border-gray-900 mb-3 uppercase text-xs tracking-widest">Projects (Enhanced)</h2>
            <div className="whitespace-pre-wrap text-gray-700">
               {data?.projects || "No projects optimized."}
            </div>
          </div>

          <div className="opacity-50 mt-10 p-4 border border-dashed border-gray-300 rounded text-center">
            <p className="italic text-xs text-gray-500">
              * This is a preview of the optimized sections. Download the JSON to use this data in the Resume Builder.
            </p>
          </div>

        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-white p-4 border-t flex justify-end gap-3 shrink-0">
        <button onClick={onClose} className="px-6 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg transition">Close</button>
      </div>
    </div>
  </div>
);

// --- MAIN PAGE COMPONENT ---
const Analyze = () => {
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [analysisData, setAnalysisData] = useState(null); 
  const [showPreview, setShowPreview] = useState(false); 

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file || !jobDesc) {
        alert("Please upload a resume and enter a job description.");
        return;
    }

    setAnalyzing(true);

    const formData = new FormData();
    formData.append('resumeFile', file);
    formData.append('userId', 'user_default_123'); 
    formData.append('jobDescription', jobDesc);

    try {
        const response = await axios.post('http://localhost:8455/api/resumes/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (response.data && response.data.customizedResumeData) {
            setAnalysisData(response.data.customizedResumeData);
            setShowResults(true);
        }

    } catch (error) {
        console.error("Error analyzing resume:", error);
        alert("Analysis failed. Ensure backend is running on port 8455.");
    } finally {
        setAnalyzing(false);
    }
  };

  // --- NEW: FUNCTION TO DOWNLOAD JSON ---
  const handleDownload = () => {
    if (!analysisData) return;
    
    // Create a Blob from the JSON data
    const jsonString = JSON.stringify(analysisData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    // Create a temporary link to trigger download
    const link = document.createElement('a');
    link.href = url;
    link.download = "optimized_resume_data.json";
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isImage = file && file.type.startsWith('image/');

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Show Modal if active */}
      {showPreview && analysisData && (
        <ResumePreviewModal 
            data={analysisData} 
            onClose={() => setShowPreview(false)} 
        />
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Resume Analysis Center</h1>
          <p className="text-blue-100">Upload your resume and job description to get a detailed AI score.</p>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 min-h-[600px]">
        
        {/* LEFT COLUMN: Inputs */}
        <div className="flex flex-col gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1 transition hover:shadow-md">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-primary flex items-center justify-center text-sm font-bold">1</div>
              Upload Resume
            </h2>
            <label className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition h-64 ${file ? 'border-primary bg-blue-50/30' : 'border-gray-200 hover:border-primary hover:bg-gray-50'}`}>
              <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.docx,.doc,.txt,.jpg,.jpeg,.png" />
              {file ? (
                <div className="animate-fade-in">
                  <div className="bg-white p-4 rounded-full shadow-lg mb-4 mx-auto w-20 h-20 flex items-center justify-center">
                    {isImage ? <ImageIcon className="h-10 w-10 text-purple-500" /> : <FileText className="h-10 w-10 text-primary" />}
                  </div>
                  <p className="font-bold text-gray-900 text-lg truncate max-w-[250px]">{file.name}</p>
                  <p className="text-sm text-green-600 font-medium mt-1 bg-green-50 px-3 py-1 rounded-full inline-block">Ready to analyze</p>
                  <button onClick={(e) => { e.preventDefault(); setFile(null); }} className="block w-full text-xs text-red-500 hover:underline mt-4">Remove file</button>
                </div>
              ) : (
                <>
                  <div className="bg-blue-50 p-5 rounded-full mb-4 text-primary group-hover:scale-110 transition"><Upload className="h-8 w-8" /></div>
                  <p className="font-bold text-gray-900 text-lg">Drop your resume here</p>
                  <p className="text-sm text-gray-400 mt-2">PDF, Text, or Image (Max 5MB)</p>
                </>
              )}
            </label>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1 transition hover:shadow-md">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-primary flex items-center justify-center text-sm font-bold">2</div>
              Job Description
            </h2>
            <textarea 
                className="w-full h-48 p-4 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none text-sm leading-relaxed" 
                placeholder="Paste the job description here..."
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
            ></textarea>
            <button onClick={handleAnalyze} disabled={!file || !jobDesc || analyzing} className={`w-full mt-6 py-4 rounded-xl font-bold shadow-lg transition flex justify-center items-center gap-2 text-white text-lg ${!file || !jobDesc || analyzing ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary hover:bg-blue-700 hover:scale-[1.01] transform'}`}>
              {analyzing ? <><Loader2 className="animate-spin" /> Analyzing...</> : <><Sparkles size={20} /> Analyze Now</>}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Results */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative flex flex-col h-full min-h-[600px]">
          {analyzing && (
            <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center">
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-20"></div>
                <div className="relative bg-white p-6 rounded-full shadow-2xl border-4 border-blue-50"><Loader2 className="h-16 w-16 text-primary animate-spin" /></div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">AI is reading your resume...</h3>
              <p className="text-gray-500">Comparing with job description</p>
            </div>
          )}

          {!showResults && !analyzing && (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-gray-50/30">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6"><Wand2 className="h-12 w-12 text-primary" /></div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Waiting for Data</h3>
              <p className="text-gray-500 mb-8 max-w-sm">Our AI engine is ready. Upload your documents to reveal your score.</p>
            </div>
          )}

          {showResults && !analyzing && analysisData && (
            <div className="flex flex-col h-full animate-fade-in">
              <div className="bg-white border-b border-gray-100 p-8 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Analysis Result</h2>
                  <p className="text-gray-500 text-sm mt-1">Based on Job Description</p>
                </div>
                <ScoreRing score={analysisData.atsScore || 0} />
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-gray-50/30">
                
                {/* 2. DYNAMIC ANALYSIS LIST */}
                <div className="grid grid-cols-1 gap-4">
                   <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <XCircle size={16} className="text-red-500" /> AI Suggestions
                      </h3>
                      <div className="space-y-4">
                        {analysisData.suggestions && analysisData.suggestions.length > 0 ? (
                            analysisData.suggestions.map((suggestion, index) => (
                                <div key={index} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                                    <div className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs font-bold whitespace-nowrap">Tip {index + 1}</div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">{suggestion}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500">No suggestions found. Great job!</p>
                        )}
                      </div>
                   </div>
                </div>

                {/* 3. AI RESUME BUILDER WITH PREVIEW */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden">
                  <div className="relative z-10">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Sparkles className="text-yellow-400" size={20} /> 
                      AI Resume Builder
                    </h3>
                    <p className="text-gray-300 text-sm mt-1 mb-4">
                      Success! AI has generated an optimized version of your resume.
                    </p>

                    <div className="flex flex-col gap-3 animate-fade-in">
                      <div className="flex gap-3">
                        {/* --- FIXED DOWNLOAD BUTTON --- */}
                        <button 
                          onClick={handleDownload}
                          className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-bold transition flex items-center justify-center gap-2"
                        >
                          <Download size={18} /> Download
                        </button>
                        
                        {/* --- VIEW BUTTON --- */}
                        <button 
                          onClick={() => setShowPreview(true)}
                          className="px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl transition flex items-center justify-center gap-2 border border-white/20" 
                          title="Preview Resume"
                        >
                          <Eye size={18} /> View Optimized
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1">
                        <CheckCircle size={12} className="text-green-500"/> ATS Score increased to {analysisData.atsScore || 0}/100
                      </p>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full filter blur-3xl opacity-20 -mr-10 -mt-10"></div>
                </div>

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analyze;