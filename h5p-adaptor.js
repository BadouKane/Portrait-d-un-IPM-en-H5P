(function (scorm) {
  scorm.version = '1.2';
  window.addEventListener('load', function () {
    scorm.init();
  });
  window.addEventListener('pagehide', function (event) {
    if (!event.persisted && scorm.connection.isActive) scorm.quit();
  });

  H5P.externalDispatcher.on('xAPI', function (event) {
    var statement = event.data.statement;
    var result = statement.result;
    // A sub-question must not finish the whole book or presentation.
    if (!result || statement.context?.contextActivities?.parent?.length) return;
    var score = result.score?.scaled;
    if (!Number.isFinite(score) && !result.completion) return;
    var status = 'completed';
    if (Number.isFinite(score)) {
      var percent = Math.max(0, Math.min(100, score * 100));
      scorm.set('cmi.core.score.min', '0');
      scorm.set('cmi.core.score.max', '100');
      scorm.set('cmi.core.score.raw', String(percent));
      var mastery = scorm.get('cmi.student_data.mastery_score');
      if (mastery && Number.isFinite(Number(mastery))) {
        status = percent >= Number(mastery) ? 'passed' : 'failed';
      } else if (typeof result.success === 'boolean') {
        status = result.success ? 'passed' : 'failed';
      }
    }
    scorm.status('set', status);
    scorm.save();
  });
})(pipwerks.SCORM);
