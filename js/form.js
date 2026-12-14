/**
 * 星尘档案 · 联系表单脚本
 * 作者：黎维盛（2024103021110）
 * 职责：联系表单的前端校验、错误提示、字数统计、提交反馈与邮箱复制
 */
(function () {
  'use strict';

  var form = document.getElementById('contactForm');
  if (!form) {
    return;
  }

  var OWNER_EMAIL = '3032183381@qq.com';
  var submitButton = form.querySelector('.btn--submit');
  var messageInput = document.getElementById('visitorMessage');
  var counter = document.getElementById('messageCounter');
  var status = document.getElementById('formStatus');
  var attempted = false;
  var keepStatusOnReset = false;

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ==================== 字段定义 ==================== */

  var fields = [
    {
      key: 'name',
      input: document.getElementById('visitorName'),
      error: document.getElementById('nameError'),
      validate: function (value) {
        if (value === '') {
          return '请填写你的称呼。';
        }
        if (value.length < 2) {
          return '称呼至少需要 2 个字符。';
        }
        if (value.length > 20) {
          return '称呼最多 20 个字符。';
        }
        return '';
      }
    },
    {
      key: 'email',
      input: document.getElementById('visitorEmail'),
      error: document.getElementById('emailError'),
      validate: function (value) {
        if (value === '') {
          return '请填写你的邮箱，方便我回复。';
        }
        if (!EMAIL_PATTERN.test(value)) {
          return '邮箱格式不正确，请检查后重试。';
        }
        return '';
      }
    },
    {
      key: 'message',
      input: messageInput,
      error: document.getElementById('messageError'),
      validate: function (value) {
        if (value === '') {
          return '写点什么吧，至少 10 个字。';
        }
        if (value.length < 10) {
          return '留言太短了，至少需要 10 个字。';
        }
        if (value.length > 300) {
          return '留言最多 300 个字。';
        }
        return '';
      }
    },
    {
      key: 'agree',
      input: document.getElementById('visitorAgree'),
      error: document.getElementById('agreeError'),
      validate: function (value, input) {
        return input.checked ? '' : '请先勾选同意后再提交。';
      }
    }
  ];

  /* ==================== 校验与提示 ==================== */

  function setFieldError(field, message) {
    if (!field.input || !field.error) {
      return;
    }

    var wrapper = field.input.closest('.field');
    field.error.textContent = message;

    if (wrapper) {
      wrapper.classList.toggle('is-invalid', message !== '');
    }

    if (message) {
      field.input.setAttribute('aria-invalid', 'true');
    } else {
      field.input.removeAttribute('aria-invalid');
    }
  }

  function validateField(field) {
    var value = field.input ? field.input.value.trim() : '';
    var message = field.validate(value, field.input);
    setFieldError(field, message);
    return message === '';
  }

  function validateAll() {
    var invalidCount = 0;
    var firstInvalid = null;

    fields.forEach(function (field) {
      var valid = validateField(field);
      if (!valid) {
        invalidCount += 1;
        if (!firstInvalid) {
          firstInvalid = field.input;
        }
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
    }

    return { valid: invalidCount === 0, invalidCount: invalidCount };
  }

  function setStatus(text, type) {
    if (!status) {
      return;
    }
    status.textContent = text;
    status.classList.toggle('is-success', type === 'success');
    status.classList.toggle('is-error', type === 'error');
  }

  /* ==================== 实时校验 ==================== */

  fields.forEach(function (field) {
    if (!field.input) {
      return;
    }

    field.input.addEventListener('blur', function () {
      if (attempted || field.input.value.trim() !== '') {
        validateField(field);
      }
    });

    field.input.addEventListener('input', function () {
      if (attempted || field.input.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });

    if (field.key === 'agree') {
      field.input.addEventListener('change', function () {
        if (attempted) {
          validateField(field);
        }
      });
    }
  });

  /* ==================== 字数统计 ==================== */

  function updateCounter() {
    if (!messageInput || !counter) {
      return;
    }
    var length = messageInput.value.length;
    counter.textContent = length + ' / 300';
    counter.style.color = length > 300 ? '#ff8d9a' : '';
  }

  if (messageInput) {
    messageInput.addEventListener('input', updateCounter);
    updateCounter();
  }

  /* ==================== 提交 ==================== */

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    attempted = true;

    var result = validateAll();
    if (!result.valid) {
      setStatus('还有 ' + result.invalidCount + ' 处需要修改，请按提示补全后再提交。', 'error');
      return;
    }

    var name = document.getElementById('visitorName').value.trim();
    var email = document.getElementById('visitorEmail').value.trim();
    var topicSelect = document.getElementById('visitorTopic');
    var topic = topicSelect ? topicSelect.value : '交流';
    var message = messageInput.value.trim();

    var subject = '[星尘档案] ' + topic + ' · 来自 ' + name;
    var body = [
      '称呼：' + name,
      '邮箱：' + email,
      '主题：' + topic,
      '',
      message,
      '',
      '—— 由个人主题网站「星尘档案」的联系表单生成'
    ].join('\n');

    var mailto = 'mailto:' + OWNER_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    setStatus('校验通过！本站是静态页面，不会自动发送数据。', 'success');

    if (status) {
      var link = document.createElement('a');
      link.href = mailto;
      link.textContent = '点击这里用邮件客户端发送';
      status.appendChild(document.createTextNode(' '));
      status.appendChild(link);
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = '已生成邮件草稿';
    }

    // 保留成功提示，清空输入内容，方便再次留言。
    // 这里的 reset 会触发下面的 reset 事件监听，用 keepStatusOnReset
    // 标记避免成功提示被立刻清空。
    keepStatusOnReset = true;
    form.reset();
    attempted = false;
    fields.forEach(function (field) {
      setFieldError(field, '');
    });
    updateCounter();

    window.setTimeout(function () {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = '发送留言';
      }
    }, 4000);
  });

  /* ==================== 重置 ==================== */

  form.addEventListener('reset', function () {
    // 提交成功后的清空：保留成功提示，不重置反馈区
    if (keepStatusOnReset) {
      keepStatusOnReset = false;
      return;
    }
    attempted = false;
    window.setTimeout(function () {
      fields.forEach(function (field) {
        setFieldError(field, '');
      });
      setStatus('', '');
      updateCounter();
    }, 0);
  });

  /* ==================== 复制邮箱 ==================== */

  var copyButtons = Array.prototype.slice.call(document.querySelectorAll('[data-copy]'));

  copyButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy');
      var original = button.textContent;

      function done(ok) {
        button.textContent = ok ? '已复制' : '复制失败';
        window.setTimeout(function () {
          button.textContent = original;
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          done(true);
        }).catch(function () {
          done(false);
        });
        return;
      }

      // 老旧浏览器的降级方案
      try {
        var helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(helper);
        done(ok);
      } catch (error) {
        done(false);
      }
    });
  });
})();
