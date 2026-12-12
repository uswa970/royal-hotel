
import express from "express";

import {
    getRoomServiceHome,
    getRoomServiceMenu,
    goToRoomServiceCheckout,
    placeRoomServiceOrder,
    getRoomServiceConfirmation
} from "../controllers/userRoomServiceController.js";

const router = express.Router();

router.get("/user/room-service", getRoomServiceHome);

router.get("/user/room-service/menu", getRoomServiceMenu);

router.post(
    "/user/room-service/checkout",
    goToRoomServiceCheckout
);

router.post(
    "/user/room-service/place-order",
    placeRoomServiceOrder
);

router.get(
    "/user/room-service/confirmation/:id",
    getRoomServiceConfirmation
);

export default router;
