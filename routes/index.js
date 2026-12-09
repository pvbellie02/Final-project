const router = require('express').Router();
const auth = require('../middleware/auth');
const A = require('../controllers/auth');
const E = require('../controllers/entries');
const X = require('../controllers/external');

router.post('/auth/register', A.register);
router.post('/auth/login', A.login);
router.post('/auth/logout', A.logout);

router.get('/entries', auth, E.list);
router.post('/entries', auth, E.create);
router.put('/entries/:id', auth, E.update);
router.delete('/entries/:id', auth, E.remove);

router.get('/external/quote', auth, X.randomQuote);
module.exports = router;