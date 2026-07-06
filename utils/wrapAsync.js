function wrapAsync(fxn) {
    return function(req, res, next) {
        fxn(req, res, next).catch(next);
    }
}

module.exports = wrapAsync;