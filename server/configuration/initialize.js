'use strict';

var $fs = require('fs'),
	$async = require('async'),
	$config = require('./config.json'),
	$db = require('./db'),
	$security = require('./security');

function main(next, options) {

	function connectToDb(onDbConnected) {

		$db.parse($config, function(err, uri) {
			$db.connect(uri, null, function(err) {
				if (err) {
					return onDbConnected(err);
				}
				onDbConnected(null, uri);
			});
		}, options);


	}

    function parseSecurity(onSecurityParsed, options) {

        $security.parse($config, function(err, securityOptions) {
            if (err) {
                return onSecurityParsed(err);
            }
            onSecurityParsed(null, securityOptions);
        }, options);

    } 

    $async.series({
		security: parseSecurity,
		db: connectToDb,
	}, function(err, config) {
        if (err) {
            return next(err);
        }
        module.exports.config = config;
        next(config);
	});

}

module.exports = {
	run: main
};

// main({}, function(err, config) {
// 	console.log(config);
// })

