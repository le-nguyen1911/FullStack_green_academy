const service = require("../services/upload.service");

exports.images = async (req, res, next) => {
  try {
    const folder = req.query.folder || "products";
    const images = await service.uploadImages(req.files, folder);
    res.status(201).json({ images });
  } catch (err) {
    next(err);
  }
};