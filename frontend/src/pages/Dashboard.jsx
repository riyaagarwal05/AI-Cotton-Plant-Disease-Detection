import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api.js";
import logger from "../utils/logger.js";

const diseaseInfo = {
  bacterial_blight: {
    title: "Bacterial Blight",
    diagnosis: [
      "Small, water-soaked spots on leaves that enlarge and turn brown or black.",
      "Lesions often start along the leaf margins or near veins.",
      "In severe cases leaves may shred or drop prematurely.",
    ],
    management: [
      "Use disease-free / certified seeds and resistant varieties when possible.",
      "Avoid overhead irrigation late in the day; keep foliage as dry as possible.",
      "Remove and destroy severely infected plant debris after harvest.",
      "Follow proper crop rotation (avoid continuous cotton in the same field).",
      "For chemical control, follow local agricultural department or agronomist advice; do not spray anything without checking label and regulations.",
    ],
  },
  curl_virus: {
    title: "Cotton Leaf Curl Virus (CLCuV)",
    diagnosis: [
      "Upward or downward curling of leaves.",
      "Thickened, dark green leaves with small veins and leaf enations (leaf-like outgrowths) on the underside.",
      "Stunted plants and reduced boll formation in severe infections.",
    ],
    management: [
      "Manage whitefly vector using integrated pest management (sticky traps, natural enemies, and recommended insecticides only under expert guidance).",
      "Remove and destroy infected plants early to reduce virus source.",
      "Avoid planting too late; follow the recommended sowing window.",
      "Use tolerant or resistant varieties where available.",
      "Keep the field weed-free, especially alternate hosts of whitefly.",
    ],
  },
  fussarium_wilt: {
    title: "Fusarium Wilt",
    diagnosis: [
      "Yellowing and wilting of older leaves first, often more on one side of the plant.",
      "Brown discoloration of vascular tissue if you split the stem.",
      "Stunted plants with poor boll retention in advanced stages.",
    ],
    management: [
      "Use resistant or tolerant varieties and healthy planting material.",
      "Practice crop rotation with non-host crops (avoid repeated cotton or other susceptible crops).",
      "Improve soil drainage; avoid waterlogging and soil compaction.",
      "Remove and destroy severely affected plants to reduce inoculum.",
      "For soil or seed treatments, follow recommendations from local agricultural extension / agronomists.",
    ],
  },
  healthy: {
    title: "Healthy Leaf",
    diagnosis: [
      "Leaf looks uniformly green without spots, wilting, or curling.",
      "No clear signs of insect damage or fungal/bacterial lesions.",
      "Plant growth appears normal for its age and variety.",
    ],
    management: [
      "Maintain balanced fertilization based on soil test (avoid excessive nitrogen).",
      "Irrigate according to crop stage, avoiding both water stress and waterlogging.",
      "Scout the field regularly for early signs of insects or disease.",
      "Follow recommended spacing and weed management to keep the canopy aerated.",
    ],
  },
};

const getDiseaseInfo = (label) => {
  if (!label) return null;

  if (diseaseInfo[label]) return diseaseInfo[label];

  const lower = label.toLowerCase();
  if (lower.includes("healthy")) return diseaseInfo.healthy;
  if (lower.includes("bact")) return diseaseInfo.bacterial_blight;
  if (lower.includes("curl")) return diseaseInfo.curl_virus;
  if (lower.includes("fus")) return diseaseInfo.fussarium_wilt;

  return null;
};

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  const logout = () => {
    logger.info("User logout initiated");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const fetchHistory = async () => {
    try {
      logger.info("Fetching prediction history");
      const res = await API.get("/predict");
      setHistory(res.data.history || []);
      logger.debug(`Retrieved ${res.data.history?.length || 0} predictions`);
    } catch (err) {
      logger.error("Failed to fetch history", err.message);
    }
  };

  useEffect(() => {
    logger.info("Dashboard mounted, fetching initial history");
    fetchHistory();
  }, []);

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    logger.info(
      `File selected: ${file.name} (${file.type}, ${file.size} bytes)`
    );
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setLoading(true);
    setResult(null);
    try {
      logger.info(`Submitting prediction for file: ${selectedFile.name}`);
      const formData = new FormData();
      formData.append("image", selectedFile);

      const res = await API.post("/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      logger.info(
        `Prediction received: ${res.data.prediction.label} (confidence: ${res.data.prediction.confidence})`
      );
      setResult(res.data.prediction);
      fetchHistory();
    } catch (err) {
      logger.error(
        `Prediction failed: ${err.response?.data?.message || err.message}`
      );
      alert(err.response?.data?.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/50 flex items-center justify-center text-emerald-400 text-xl">
            🌿
          </span>
          <div>
            <h1 className="text-sm font-semibold">CottonLeaf AI</h1>
            <p className="text-[11px] text-slate-400">
              Cotton plant disease detection
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="text-xs px-3 py-1.5 rounded-full border border-slate-700 hover:border-red-500 hover:text-red-300 transition"
        >
          Logout
        </button>
      </header>

      <main className="flex-1 px-4 sm:px-8 py-6 flex flex-col gap-6 lg:flex-row">
        {/* Left: Upload + Result */}
        <section className="w-full lg:w-2/3 space-y-4">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl shadow-slate-950/60">
            <h2 className="text-lg font-semibold mb-1">
              Upload cotton leaf image
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Use a clear, close-up image of a single leaf or plant for best
              results.
            </p>

            <form onSubmit={onSubmit} className="space-y-4">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-2xl px-4 py-8 cursor-pointer hover:border-emerald-500/80 transition">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onFileChange}
                />
                <div className="flex flex-col items-center gap-2">
                  <span className="text-3xl">📷</span>
                  <p className="text-sm font-medium">
                    {selectedFile
                      ? selectedFile.name
                      : "Click to choose an image"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    PNG / JPG / JPEG • up to ~5MB
                  </p>
                </div>
              </label>

              {previewUrl && (
                <div className="flex flex-col sm:flex-row gap-4 items-start mt-2">
                  <div className="w-full sm:w-48 rounded-xl overflow-hidden border border-slate-700">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-48 object-cover"
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    Preview of the image that will be analyzed by the model.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={!selectedFile || loading}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 text-sm font-semibold transition"
              >
                {loading ? "Analyzing..." : "Analyze leaf"}
              </button>
            </form>
          </div>

          {/* Result card with diagnosis + management */}
          {result &&
            (() => {
              const info = getDiseaseInfo(result.label);
              return (
                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold">Latest prediction</h3>
                    <span className="text-[11px] text-slate-400">
                      Confidence: {(result.confidence * 100).toFixed(1)}%
                    </span>
                  </div>

                  <p className="text-xl font-semibold text-emerald-400">
                    {info?.title || result.label}
                  </p>

                  {info && (
                    <>
                      <h4 className="mt-3 text-xs font-semibold text-slate-300 uppercase tracking-wide">
                        Diagnosis clues
                      </h4>
                      <ul className="mt-1 text-[11px] text-slate-300 list-disc list-inside space-y-1">
                        {info.diagnosis.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>

                      <h4 className="mt-3 text-xs font-semibold text-slate-300 uppercase tracking-wide">
                        Management suggestions
                      </h4>
                      <ul className="mt-1 text-[11px] text-slate-300 list-disc list-inside space-y-1">
                        {info.management.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>

                      <p className="mt-3 text-[10px] text-slate-500">
                        ⚠ This tool provides AI-based image assessment and
                        general guidance. Always confirm with a local agronomist
                        or extension officer before deciding on specific
                        chemical treatments.
                      </p>
                    </>
                  )}

                  {!info && (
                    <p className="mt-2 text-xs text-slate-300">
                      Model detected: {result.label}. Please cross-verify
                      visually and consult local agronomy experts for specific
                      treatment.
                    </p>
                  )}
                </div>
              );
            })()}
        </section>

        {/* Right: History */}
        <section className="w-full lg:w-1/3">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 h-full">
            <h2 className="text-sm font-semibold mb-3">Recent analyses</h2>
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {history.length === 0 && (
                <p className="text-xs text-slate-500">
                  No predictions yet. Upload your first image to see history
                  here.
                </p>
              )}
              {history.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between text-xs bg-slate-950/50 border border-slate-800 rounded-xl px-3 py-2"
                >
                  <div>
                    <p className="font-medium text-slate-100">{item.label}</p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-[11px] px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
                    {(item.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
