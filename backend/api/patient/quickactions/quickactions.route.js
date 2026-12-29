// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const express = require("express");

const quickActionsController = require("./quickactions.controller");

const {
    authenticate,
    authorizeRoles
} = require("../../../middleware/auth.middleware");

const {
    measurementTypeValidator,
    addMeasurementValidator
} = require("./quickactions.validator");


// -------------------------------------------------------- Initialize Router -------------------------------------------------------- //

const router = express.Router();


// -------------------------------------------------------- Cache Control -------------------------------------------------------- //

router.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});


// -------------------------------------------------------- Authentication And Authorization -------------------------------------------------------- //

router.use(authenticate);
router.use(authorizeRoles("Patient"));


// -------------------------------------------------------- Get Measurement Types -------------------------------------------------------- //

router.get(
    "/measurement-types",
    quickActionsController.getMeasurementTypes
);


// -------------------------------------------------------- Get Measurement Units -------------------------------------------------------- //

router.get(
    "/measurement-types/:type/units",
    measurementTypeValidator,
    quickActionsController.getMeasurementUnits
);


// -------------------------------------------------------- Add Patient Measurement -------------------------------------------------------- //

router.post(
    "/measurements",
    addMeasurementValidator,
    quickActionsController.addMeasurement
);


// -------------------------------------------------------- Module Exports -------------------------------------------------------- //

module.exports = router;