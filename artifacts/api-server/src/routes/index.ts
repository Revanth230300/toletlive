import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propertiesRouter from "./properties";
import citiesRouter from "./cities";
import projectsRouter from "./projects";
import developersRouter from "./developers";
import priceTrendsRouter from "./priceTrends";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(propertiesRouter);
router.use(citiesRouter);
router.use(projectsRouter);
router.use(developersRouter);
router.use(priceTrendsRouter);
router.use(storageRouter);

export default router;
