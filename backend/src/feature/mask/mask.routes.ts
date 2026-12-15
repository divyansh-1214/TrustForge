import express from "express";
import axios from "axios";

const maskRouter = express.Router();

maskRouter.post("/", async (req, res) => {
  const { prompt } = req.body;
  if (typeof prompt !== "string" || prompt.trim() === "") {
    return res.status(400).json({ success: false, error: "prompt is required" });
  }

  const aiServiceUrl =
    process.env.FAST_API_BACKEND ??
    "http://127.0.0.1:8000";

  try {
    const response = await axios.post(`${aiServiceUrl}/v1/mask`, {
      text: prompt.trim(),
    });
    return res.json(response.data);
  } catch (error) {
    console.error(error);
    if (axios.isAxiosError(error)) {
      return res.status(error.response?.status ?? 502).json({
        success: false,
        error: "AI service request failed",
        details: error.response?.data,
      });
    }
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default maskRouter;
