const service = require("./doctorProfile.service");

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const parseDocumentId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const getProfile = asyncHandler(async (req, res) => {
  const data = await service.getProfile(req.user.id);
  return res.status(200).json({ success: true, data });
});

const updatePersonal = asyncHandler(async (req, res) => {
  const data = await service.updatePersonal(req.user.id, req.body || {});
  return res.status(200).json({
    success: true,
    message: "Personal information updated.",
    data,
  });
});

const updateProfessional = asyncHandler(async (req, res) => {
  const data = await service.updateProfessional(req.user.id, req.body || {});
  return res.status(200).json({
    success: true,
    message: "Professional details updated.",
    data,
  });
});

const saveRegistrationDetails = asyncHandler(async (req, res) => {
  const data = await service.saveRegistrationDetails(req.user.id, req.body || {});
  return res.status(200).json({
    success: true,
    message: "Registration details saved for verification.",
    data,
  });
});

const uploadDocument = asyncHandler(async (req, res) => {
  const data = await service.uploadDocument(
    req.user.id,
    req.params.documentType,
    req.file
  );

  return res.status(201).json({
    success: true,
    message: "Document uploaded for review.",
    data,
  });
});

const listDocuments = asyncHandler(async (req, res) => {
  const data = await service.listDocuments(req.user.id);
  return res.status(200).json({ success: true, data });
});

const downloadDocument = asyncHandler(async (req, res, next) => {
  const documentId = parseDocumentId(req.params.documentId);
  if (!documentId) {
    return res.status(400).json({
      success: false,
      message: "Invalid document id.",
    });
  }

  const document = await service.getDocument(req.user.id, documentId);

  return res.download(
    document.filePath,
    document.original_name,
    (error) => {
      if (error && !res.headersSent) next(error);
    }
  );
});

const deleteDocument = asyncHandler(async (req, res) => {
  const documentId = parseDocumentId(req.params.documentId);
  if (!documentId) {
    return res.status(400).json({
      success: false,
      message: "Invalid document id.",
    });
  }

  await service.deleteDocument(req.user.id, documentId);
  return res.status(200).json({
    success: true,
    message: "Document deleted.",
  });
});

const uploadPhoto = asyncHandler(async (req, res) => {
  const data = await service.uploadPhoto(req.user.id, req.file);
  return res.status(200).json({
    success: true,
    message: "Profile photo updated.",
    data,
  });
});

const getPhoto = asyncHandler(async (req, res, next) => {
  const photo = await service.getPhoto(req.user.id);

  return res.download(photo.filePath, photo.fileName, (error) => {
    if (error && !res.headersSent) next(error);
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const data = await service.changePassword(req.user.id, req.body);
  return res.status(200).json({
    success: true,
    message: "Password changed successfully.",
    data,
  });
});

const updateTwoFactor = asyncHandler(async (req, res) => {
  const data = await service.updateTwoFactor(req.user.id, req.body);
  return res.status(200).json({
    success: true,
    message: "Security settings updated.",
    data,
  });
});

module.exports = {
  getProfile,
  updatePersonal,
  updateProfessional,
  saveRegistrationDetails,
  uploadDocument,
  listDocuments,
  downloadDocument,
  deleteDocument,
  uploadPhoto,
  getPhoto,
  changePassword,
  updateTwoFactor,
};
