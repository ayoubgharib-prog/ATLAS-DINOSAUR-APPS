var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"));
var import_path = __toESM(require("path"));
var import_vite = require("vite");
var import_nodemailer = __toESM(require("nodemailer"));
var import_multer = __toESM(require("multer"));
var import_fs = __toESM(require("fs"));
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  const uploadDir = import_path.default.join(process.cwd(), "public");
  if (!import_fs.default.existsSync(uploadDir)) {
    import_fs.default.mkdirSync(uploadDir, { recursive: true });
  }
  const storage = import_multer.default.diskStorage({
    destination: function(req, file, cb) {
      cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
      const ext = import_path.default.extname(file.originalname);
      cb(null, file.fieldname + "-" + Date.now() + ext);
    }
  });
  const upload = (0, import_multer.default)({ storage });
  app.use(import_express.default.json({ limit: "50mb" }));
  app.post("/api/settings/upload", upload.fields([
    { name: "appLogo", maxCount: 1 },
    { name: "receiptLogo", maxCount: 1 },
    { name: "appBackground", maxCount: 1 }
  ]), (req, res) => {
    try {
      const files = req.files;
      const paths = {};
      if (files["appLogo"] && files["appLogo"].length > 0) {
        paths.appLogo = "/" + files["appLogo"][0].filename;
      }
      if (files["receiptLogo"] && files["receiptLogo"].length > 0) {
        paths.receiptLogo = "/" + files["receiptLogo"][0].filename;
      }
      if (files["appBackground"] && files["appBackground"].length > 0) {
        paths.appBackground = "/" + files["appBackground"][0].filename;
      }
      res.json({ success: true, paths });
    } catch (error) {
      console.error("Upload Error:", error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  });
  const CATEGORIES = [
    { id: "all", name: "Tous les Articles", color: "#94A3B8" },
    { id: "boissons_chaudes", name: "Boissons Chaudes", color: "#7C2D12" },
    { id: "boissons_froides", name: "Boissons Froides", color: "#0EA5E9" },
    { id: "jus", name: "Jus Frais", color: "#F59E0B" },
    { id: "viennoiseries", name: "Petit D\xE9jeuner", color: "#D97706" }
  ];
  const PRODUCTS = [
    { id: "1", name: "Caf\xE9 Noir", price: 15, categoryId: "boissons_chaudes", imagePath: "" },
    { id: "2", name: "Caf\xE9 au Lait", price: 18, categoryId: "boissons_chaudes", imagePath: "" },
    { id: "3", name: "Coca Cola", price: 10, categoryId: "boissons_froides", imagePath: "" },
    { id: "4", name: "Jus d'Orange", price: 25, categoryId: "jus", imagePath: "" },
    { id: "5", name: "Croissant", price: 8, categoryId: "viennoiseries", imagePath: "" }
  ];
  app.get("/api/menu", (req, res) => {
    res.json({ categories: CATEGORIES, products: PRODUCTS });
  });
  app.post("/api/orders", (req, res) => {
    console.log("Incoming Network Order:", req.body);
    res.json({ success: true, message: "Order received by server" });
  });
  app.post("/api/send-report", async (req, res) => {
    const { config, subject, body, attachment } = req.body;
    if (!config || !config.senderEmail || !config.appPassword) {
      return res.status(400).json({ error: "Missing email configuration" });
    }
    const port = parseInt(config.smtpPort) || 587;
    const isSecure = port === 465;
    try {
      console.log("Initializing SMTP transporter with config:", {
        host: config.smtpServer,
        port,
        secure: isSecure,
        user: config.senderEmail
      });
      const transporter = import_nodemailer.default.createTransport({
        host: config.smtpServer || "smtp.gmail.com",
        port,
        secure: isSecure,
        // Secure is true if port is 465
        auth: {
          user: config.senderEmail,
          pass: config.appPassword
        },
        debug: true,
        // User requested debug: true
        logger: true
        // User requested logger: true
      });
      const mailOptions = {
        from: config.senderEmail,
        to: config.receiverEmail,
        subject: subject || "POS Sales Report",
        text: body || "Please find the attached sales report.",
        attachments: attachment ? [
          {
            filename: attachment.filename || "report.csv",
            content: attachment.content,
            encoding: "base64"
          }
        ] : []
      };
      const info = await transporter.sendMail(mailOptions);
      console.log("Email sent successfully:", info.messageId);
      res.json({ success: true, messageId: info.messageId });
    } catch (error) {
      console.error("SMTP Error Message:", error);
      res.status(500).json({
        error: "Failed to send email",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
