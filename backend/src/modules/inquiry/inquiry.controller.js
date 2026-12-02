import {
  createInquiry,
  getInquiryById,
  listInquiries,
  updateInquiry,
  deleteInquiry,
  exportInquiriesCsv,
} from "./inquiry.service.js";

import {
  validateCreateInquiry,
  validateInquiryUpdate,
} from "./inquiry.validator.js";
import { isHoneypotTriggered } from "../../utils/validation.js";

export const create = async (req, res, next) => {
  try {
    if (isHoneypotTriggered(req.body)) {
      return res.status(201).json({
        success: true,
        message: "Inquiry submitted successfully",
        data: { inquiry: null },
        requestId: req.id,
      });
    }

    const validation = validateCreateInquiry(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors,
        requestId: req.id,
      });
    }

    const inquiry = await createInquiry(validation.data);

    return res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully",
      data: {
        inquiry,
      },
      requestId: req.id,
    });
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const result = await listInquiries({
      status: req.query.status,
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
    });

    return res.status(200).json({
      success: true,
      data: result,
      requestId: req.id,
    });
  } catch (error) {
    next(error);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const inquiry = await getInquiryById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found",
        errors: {},
        requestId: req.id,
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        inquiry,
      },
      requestId: req.id,
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const validation = validateInquiryUpdate(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors,
        requestId: req.id,
      });
    }

    const inquiry = await updateInquiry(
      req.params.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Inquiry updated successfully",
      data: {
        inquiry,
      },
      requestId: req.id,
    });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await deleteInquiry(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Inquiry deleted successfully",
      requestId: req.id,
    });
  } catch (error) {
    next(error);
  }
};

export const exportCsv = async (req, res, next) => {
  try {
    const csv = await exportInquiriesCsv({
      status: req.query.status,
      search: req.query.search,
    });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="inquiries_export.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};
