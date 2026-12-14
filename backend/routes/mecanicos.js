import { Router } from 'express'
import * as controller from '../controllers/mecanicosController.js'

const router = Router()

router.get('/', controller.listar)
router.get('/:id', controller.buscar)
router.post('/', controller.cadastrar)
router.put('/:id', controller.atualizar)
router.delete('/:id', controller.excluir)

export default router
