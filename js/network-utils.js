(function () {
  function formatApiErrorMessage(data, statusText) {
    if (data && typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
    if (typeof statusText === 'string' && statusText.trim()) {
      return statusText;
    }
    return 'Request failed';
  }

  function isRetryableStatus(status) {
    return status === 408 || status === 429 || status >= 500;
  }

  window.iConnectUtils = {
    formatApiErrorMessage,
    isRetryableStatus,
  };
})();
