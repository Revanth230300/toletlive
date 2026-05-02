import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propertiesRouter from "./properties";
import citiesRouter from "./cities";
import projectsRouter from "./projects";
import developersRouter from "./developers";
import priceTrendsRouter from "./priceTrends";
import storageRouter from "./storage";
import subscriptionsRouter from "./subscriptions";
import aiRouter from "./ai";
import verificationRouter from "./verification";
import shortlistRouter from "./shortlist";
import walkReportsRouter from "./walkReports";
import weatherRouter from "./weather";
import forecastRouter from "./forecast";
import fraudReportsRouter from "./fraudReports";

const router: IRouter = Router();

router.use(healthRouter);
router.use(propertiesRouter);
router.use(verificationRouter);
router.use(shortlistRouter);
router.use(walkReportsRouter);
router.use(weatherRouter);
router.use(forecastRouter);
router.use(fraudReportsRouter);
router.use(citiesRouter);
router.use(projectsRouter);
router.use(developersRouter);
router.use(priceTrendsRouter);
router.use(storageRouter);
router.use(subscriptionsRouter);
router.use(aiRouter);

export default router;
