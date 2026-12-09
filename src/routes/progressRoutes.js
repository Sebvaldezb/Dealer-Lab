const router=require('express').Router();
const noStoreAcademico = require('../middlewares/noStoreAcademico.js');
router.use(noStoreAcademico);
const c=require('../controllers/progressControllers.js');
const {autenticar,autorizar}=require('../middlewares/authMiddleware.js');
router.get('/juego/:idJuego',autenticar,autorizar('participante'),c.listarPorJuego);
router.put('/leccion/:id',autenticar,autorizar('participante'),c.guardar);
module.exports=router;
