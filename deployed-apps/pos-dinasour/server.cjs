var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// server.ts
var server_exports = {};
__export(server_exports, {
  CategoryModel: () => CategoryModel,
  NetworkOrderModel: () => NetworkOrderModel,
  OrderModel: () => OrderModel,
  ProductModel: () => ProductModel,
  SettingsModel: () => SettingsModel
});
module.exports = __toCommonJS(server_exports);
var import_express = __toESM(require("express"));
var import_path = __toESM(require("path"));
var import_vite = require("vite");
var import_nodemailer = __toESM(require("nodemailer"));
var import_multer = __toESM(require("multer"));
var import_fs = __toESM(require("fs"));
var import_mongoose = __toESM(require("mongoose"));
var import_dotenv = __toESM(require("dotenv"));
import_dotenv.default.config();
var MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/pos_dinosaur";
console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);
import_mongoose.default.connect(MONGODB_URI).then(() => {
  console.log("Successfully connected to MongoDB.");
  seedDatabase();
}).catch((err) => {
  console.error("CRITICAL: Error connecting to MongoDB:", err);
});
var CategorySchema = new import_mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  color: { type: String, default: "#94A3B8" }
}, { timestamps: true });
var CategoryModel = import_mongoose.default.model("Category", CategorySchema);
var ProductSchema = new import_mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  purchasePrice: { type: Number, required: true },
  stockQuantity: { type: Number, required: true, default: 0 },
  unit: { type: String, required: true },
  barcode: { type: String, required: true },
  description: { type: String, default: "" },
  lowStockAlert: { type: Number, default: 0 },
  categoryId: { type: String, required: true },
  categoryColor: { type: String, default: "" },
  vatRate: { type: Number, default: 0 },
  imagePath: { type: String, default: "" }
}, { timestamps: true });
var ProductModel = import_mongoose.default.model("Product", ProductSchema);
var LogEntrySchema = new import_mongoose.Schema({
  actionName: { type: String, required: true },
  itemAffected: { type: String },
  originalPrice: { type: Number },
  adjustedPrice: { type: Number },
  reason: { type: String, required: true },
  timestamp: { type: String, required: true },
  employee: { type: String, required: true }
});
var NestedProductSchema = new import_mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  purchasePrice: { type: Number },
  stockQuantity: { type: Number },
  unit: { type: String },
  barcode: { type: String },
  description: { type: String },
  lowStockAlert: { type: Number },
  categoryId: { type: String },
  categoryColor: { type: String },
  vatRate: { type: Number },
  imagePath: { type: String }
});
var OrderItemSchema = new import_mongoose.Schema({
  id: { type: String, required: true },
  product: { type: NestedProductSchema, required: true },
  quantity: { type: Number, required: true }
});
var OrderSchema = new import_mongoose.Schema({
  id: { type: String, required: true, unique: true },
  status: { type: String, enum: ["paid", "voided"], default: "paid" },
  parentOrderId: { type: String },
  isPartial: { type: Boolean, default: false },
  paymentPart: { type: Number },
  timestamp: { type: String, required: true },
  items: { type: [OrderItemSchema], required: true },
  subtotal: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  discountType: { type: String, enum: ["percentage", "fixed"] },
  discountValue: { type: Number },
  taxAmount: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  giftCardAmount: { type: Number },
  waiterName: { type: String, required: true },
  tableNumber: { type: import_mongoose.Schema.Types.Mixed },
  logs: { type: [LogEntrySchema], default: [] }
}, { timestamps: true });
var OrderModel = import_mongoose.default.model("Order", OrderSchema);
var NetworkOrderItemSchema = new import_mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }
});
var NetworkOrderSchema = new import_mongoose.Schema({
  id: { type: String, required: true, unique: true },
  table: { type: String, required: true },
  time: { type: String, required: true },
  items: { type: [NetworkOrderItemSchema], required: true },
  total: { type: Number, required: true },
  status: { type: String, enum: ["pending", "accepted", "cancelled"], default: "pending" }
}, { timestamps: true });
var NetworkOrderModel = import_mongoose.default.model("NetworkOrder", NetworkOrderSchema);
var SettingsSchema = new import_mongoose.Schema({
  key: { type: String, default: "global", unique: true },
  receiptSettings: {
    hotelName: { type: String, default: "CAF\xC9 RESTAURANT DU SUD" },
    address: { type: String, default: "Boulevard Mohamed V, Casablanca" },
    phone: { type: String, default: "Tel: +212 522 00 00 00" },
    headerMessage: { type: String, default: "Bienvenue chez nous !" },
    footerMessage: { type: String, default: "Merci pour votre visite !" },
    showLogo: { type: Boolean, default: true },
    fontSize: { type: String, default: "medium" },
    autoPrint: { type: Boolean, default: false },
    silentPrint: { type: Boolean, default: false },
    deviceName: { type: String, default: "" },
    showTax: { type: Boolean, default: true }
  },
  customAssets: {
    appLogo: { type: String, default: "" },
    receiptLogo: { type: String, default: "" },
    appBackground: { type: String, default: "" }
  },
  emailConfig: {
    senderEmail: { type: String, default: "" },
    appPassword: { type: String, default: "" },
    receiverEmail: { type: String, default: "" },
    smtpServer: { type: String, default: "smtp.gmail.com" },
    smtpPort: { type: String, default: "465" }
  }
}, { timestamps: true });
var SettingsModel = import_mongoose.default.model("Settings", SettingsSchema);
async function seedDatabase() {
  try {
    const categoryCount = await CategoryModel.countDocuments();
    if (categoryCount === 0) {
      console.log("No categories found in MongoDB. Seeding default categories...");
      const DEFAULT_CATEGORIES = [
        { id: "all", name: "Tous les Articles", color: "#94A3B8" },
        { id: "boissons_chaudes", name: "Boissons Chaudes", color: "#7C2D12" },
        { id: "boissons_froides", name: "Boissons Froides", color: "#0EA5E9" },
        { id: "jus", name: "Jus Frais", color: "#F59E0B" },
        { id: "viennoiseries", name: "Petit D\xE9jeuner", color: "#D97706" },
        { id: "snacks", name: "Snacks & Fast Food", color: "#DC2626" },
        { id: "plats", name: "Plats Principaux", color: "#059669" },
        { id: "desserts", name: "Desserts", color: "#DB2777" },
        { id: "produits_base", name: "Produits de Base", color: "#4B5563" },
        { id: "consommables", name: "Consommables", color: "#6B7280" }
      ];
      await CategoryModel.insertMany(DEFAULT_CATEGORIES);
      console.log("Categories seeded successfully.");
    }
    const productCount = await ProductModel.countDocuments();
    if (productCount === 0) {
      console.log("No products found in MongoDB. Seeding default products...");
      const DEFAULT_PRODUCTS = [
        { id: "1", name: "Caf\xE9 Noir", price: 15, purchasePrice: 5, stockQuantity: 100, unit: "Pi\xE8ce", barcode: "1001", description: "Caf\xE9 noir pur", lowStockAlert: 10, categoryId: "boissons_chaudes", categoryColor: "#D97706", vatRate: 20 },
        { id: "2", name: "Caf\xE9 au Lait", price: 18, purchasePrice: 7, stockQuantity: 100, unit: "Pi\xE8ce", barcode: "1002", description: "Caf\xE9 avec lait chaud", lowStockAlert: 10, categoryId: "boissons_chaudes", categoryColor: "#D97706", vatRate: 20 },
        { id: "3", name: "Th\xE9 \xE0 la Menthe", price: 12, purchasePrice: 3, stockQuantity: 100, unit: "Pi\xE8ce", barcode: "1003", description: "Th\xE9 vert \xE0 la menthe fra\xEEche", lowStockAlert: 10, categoryId: "boissons_chaudes", categoryColor: "#D97706", vatRate: 20 },
        { id: "4", name: "Coca Cola", price: 10, purchasePrice: 6, stockQuantity: 50, unit: "Bouteille", barcode: "2001", description: "Boisson rafra\xEEchissante", lowStockAlert: 12, categoryId: "boissons_froides", categoryColor: "#3B82F6", vatRate: 20 },
        { id: "5", name: "Eau Min\xE9rale 0.5L", price: 6, purchasePrice: 2, stockQuantity: 200, unit: "Bouteille", barcode: "2002", description: "Eau min\xE9rale naturelle", lowStockAlert: 24, categoryId: "boissons_froides", categoryColor: "#3B82F6", vatRate: 20 },
        { id: "6", name: "Jus d'Orange", price: 25, purchasePrice: 10, stockQuantity: 30, unit: "Pi\xE8ce", barcode: "3001", description: "Jus d'orange press\xE9", lowStockAlert: 5, categoryId: "jus", categoryColor: "#F59E0B", vatRate: 20 },
        { id: "7", name: "Croissant", price: 8, purchasePrice: 4, stockQuantity: 20, unit: "Pi\xE8ce", barcode: "4001", description: "Pur beurre", lowStockAlert: 5, categoryId: "viennoiseries", categoryColor: "#8B5CF6", vatRate: 10 },
        { id: "8", name: "Pain au Chocolat", price: 10, purchasePrice: 5, stockQuantity: 20, unit: "Pi\xE8ce", barcode: "4002", description: "Viennoiserie au chocolat", lowStockAlert: 5, categoryId: "viennoiseries", categoryColor: "#8B5CF6", vatRate: 10 },
        { id: "9", name: "Pizza Margherita", price: 45, purchasePrice: 20, stockQuantity: 15, unit: "Pi\xE8ce", barcode: "5001", description: "Tomate, mozzarella, basilic", lowStockAlert: 3, categoryId: "snacks", categoryColor: "#EF4444", vatRate: 20 },
        { id: "10", name: "Burger Classique", price: 55, purchasePrice: 30, stockQuantity: 15, unit: "Pi\xE8ce", barcode: "5002", description: "Boeuf, fromage, salade", lowStockAlert: 3, categoryId: "snacks", categoryColor: "#EF4444", vatRate: 20 },
        { id: "11", name: "Tagine de Poulet", price: 75, purchasePrice: 40, stockQuantity: 10, unit: "Pi\xE8ce", barcode: "6001", description: "Plat traditionnel marocain", lowStockAlert: 2, categoryId: "plats", categoryColor: "#10B981", vatRate: 20 },
        { id: "12", name: "Couscous Vendredi", price: 85, purchasePrice: 45, stockQuantity: 10, unit: "Pi\xE8ce", barcode: "6002", description: "Couscous hebdomadaire", lowStockAlert: 2, categoryId: "plats", categoryColor: "#10B981", vatRate: 20 },
        { id: "13", name: "Tarte au Pomme", price: 30, purchasePrice: 15, stockQuantity: 12, unit: "Pi\xE8ce", barcode: "7001", description: "Pommes caram\xE9lis\xE9es", lowStockAlert: 3, categoryId: "desserts", categoryColor: "#EC4899", vatRate: 20 },
        { id: "14", name: "Glace Vanille", price: 20, purchasePrice: 8, stockQuantity: 40, unit: "Pi\xE8ce", barcode: "7002", description: "Cr\xE8me glac\xE9e onctueuse", lowStockAlert: 10, categoryId: "desserts", categoryColor: "#EC4899", vatRate: 20 }
      ];
      await ProductModel.insertMany(DEFAULT_PRODUCTS);
      console.log("Products seeded successfully.");
    }
    const settingsCount = await SettingsModel.countDocuments();
    if (settingsCount === 0) {
      console.log("No settings found in MongoDB. Seeding default settings...");
      const defaultSettings = new SettingsModel({
        key: "global",
        receiptSettings: {
          hotelName: "CAF\xC9 RESTAURANT DU SUD",
          address: "Boulevard Mohamed V, Casablanca",
          phone: "Tel: +212 522 00 00 00",
          headerMessage: "Bienvenue chez nous !",
          footerMessage: "Merci pour votre visite !",
          showLogo: true,
          fontSize: "medium",
          autoPrint: false,
          silentPrint: false,
          deviceName: "",
          showTax: true
        },
        customAssets: {
          appLogo: "",
          receiptLogo: "",
          appBackground: ""
        },
        emailConfig: {
          senderEmail: "",
          appPassword: "",
          receiverEmail: "",
          smtpServer: "smtp.gmail.com",
          smtpPort: "465"
        }
      });
      await defaultSettings.save();
      console.log("Settings seeded successfully.");
    }
  } catch (err) {
    console.error("Error seeding default data:", err);
  }
}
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
  ]), async (req, res) => {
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
      const updateFields = {};
      if (paths.appLogo) updateFields["customAssets.appLogo"] = paths.appLogo;
      if (paths.receiptLogo) updateFields["customAssets.receiptLogo"] = paths.receiptLogo;
      if (paths.appBackground) updateFields["customAssets.appBackground"] = paths.appBackground;
      if (Object.keys(updateFields).length > 0) {
        await SettingsModel.findOneAndUpdate(
          { key: "global" },
          { $set: updateFields },
          { upsert: true, new: true }
        );
      }
      res.json({ success: true, paths });
    } catch (error) {
      console.error("Upload Error:", error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  });
  app.get("/api/menu", async (req, res) => {
    try {
      const categories = await CategoryModel.find({}, { _id: 0, __v: 0 }).lean();
      const products = await ProductModel.find({}, { _id: 0, __v: 0 }).lean();
      res.json({ categories, products });
    } catch (error) {
      console.error("Failed to fetch menu:", error);
      res.status(500).json({ error: "Failed to load menu data" });
    }
  });
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      console.log("Incoming Order:", orderData);
      const isNetworkOrder = orderData.items && orderData.items.length > 0 && !orderData.items[0].product;
      if (isNetworkOrder) {
        const netOrder = new NetworkOrderModel(orderData);
        await netOrder.save();
        res.json({ success: true, message: "Order received by server" });
      } else {
        const posOrder = new OrderModel(orderData);
        await posOrder.save();
        res.json({ success: true, message: "POS order saved to database" });
      }
    } catch (error) {
      console.error("Save Order Error:", error);
      res.status(500).json({ error: "Failed to process order", details: error instanceof Error ? error.message : String(error) });
    }
  });
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await OrderModel.find({}, { _id: 0, __v: 0 }).sort({ createdAt: -1 }).lean();
      res.json(orders);
    } catch (error) {
      console.error("Fetch Orders Error:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });
  app.put("/api/orders/:id", async (req, res) => {
    try {
      const updatedOrder = await OrderModel.findOneAndUpdate(
        { id: req.params.id },
        req.body,
        { new: true, projection: { _id: 0, __v: 0 } }
      ).lean();
      if (!updatedOrder) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(updatedOrder);
    } catch (error) {
      console.error("Update Order Error:", error);
      res.status(500).json({ error: "Failed to update order" });
    }
  });
  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const deletedOrder = await OrderModel.findOneAndDelete({ id: req.params.id });
      if (!deletedOrder) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json({ success: true, message: "Order successfully deleted" });
    } catch (error) {
      console.error("Delete Order Error:", error);
      res.status(500).json({ error: "Failed to delete order" });
    }
  });
  app.get("/api/products", async (req, res) => {
    try {
      const products = await ProductModel.find({}, { _id: 0, __v: 0 }).lean();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });
  app.post("/api/products", async (req, res) => {
    try {
      const newProduct = new ProductModel(req.body);
      await newProduct.save();
      const responseObj = newProduct.toObject();
      delete responseObj._id;
      delete responseObj.__v;
      res.status(201).json(responseObj);
    } catch (error) {
      res.status(400).json({ error: "Failed to create product", details: error });
    }
  });
  app.put("/api/products/:id", async (req, res) => {
    try {
      const updatedProduct = await ProductModel.findOneAndUpdate(
        { id: req.params.id },
        req.body,
        { new: true, projection: { _id: 0, __v: 0 } }
      ).lean();
      if (!updatedProduct) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(updatedProduct);
    } catch (error) {
      res.status(400).json({ error: "Failed to update product", details: error });
    }
  });
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const deletedProduct = await ProductModel.findOneAndDelete({ id: req.params.id });
      if (!deletedProduct) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json({ success: true, message: "Product deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await SettingsModel.findOne({ key: "global" }, { _id: 0, __v: 0 }).lean();
      if (!settings) {
        return res.status(404).json({ error: "Settings not found" });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });
  app.put("/api/settings", async (req, res) => {
    try {
      const updatedSettings = await SettingsModel.findOneAndUpdate(
        { key: "global" },
        req.body,
        { new: true, upsert: true, projection: { _id: 0, __v: 0 } }
      ).lean();
      res.json(updatedSettings);
    } catch (error) {
      res.status(400).json({ error: "Failed to update settings", details: error });
    }
  });
  app.post("/api/send-report", async (req, res) => {
    let { config, subject, body, attachment } = req.body;
    if (!config || !config.senderEmail || !config.appPassword) {
      try {
        const globalSettings = await SettingsModel.findOne({ key: "global" });
        if (globalSettings && globalSettings.emailConfig && globalSettings.emailConfig.senderEmail) {
          config = {
            senderEmail: globalSettings.emailConfig.senderEmail,
            appPassword: globalSettings.emailConfig.appPassword,
            receiverEmail: globalSettings.emailConfig.receiverEmail,
            smtpServer: globalSettings.emailConfig.smtpServer,
            smtpPort: globalSettings.emailConfig.smtpPort
          };
        }
      } catch (err) {
        console.error("Failed to read email settings from MongoDB:", err);
      }
    }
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
        logger: true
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CategoryModel,
  NetworkOrderModel,
  OrderModel,
  ProductModel,
  SettingsModel
});
//# sourceMappingURL=server.cjs.map
