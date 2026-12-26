// Every tool the panel offers, in the order the home screen lists them within each group.
// 分组键保持稳定，显示名称和搜索词采用中文。
import ansi from './views/ansi.js'
import ascii from './views/ascii.js'
import base64 from './views/base64.js'
import binary from './views/binary.js'
import bcrypt from './views/bcrypt.js'
import changeCase from './views/case.js'
import cert from './views/cert.js'
import chars from './views/chars.js'
import chmod from './views/chmod.js'
import cidr from './views/cidr.js'
import color from './views/color.js'
import cron from './views/cron.js'
import cssunits from './views/cssunits.js'
import csv from './views/csv.js'
import curl from './views/curl.js'
import diff from './views/diff.js'
import docker from './views/docker.js'
import env from './views/env.js'
import escape from './views/escape.js'
import hash from './views/hash.js'
import http from './views/http.js'
import ids from './views/ids.js'
import image from './views/image.js'
import json from './views/json.js'
import jsondiff from './views/jsondiff.js'
import jsonpath from './views/jsonpath.js'
import jsx from './views/jsx.js'
import jwt from './views/jwt.js'
import lines from './views/lines.js'
import mock from './views/mock.js'
import number from './views/number.js'
import password from './views/password.js'
import ports from './views/ports.js'
import punctuation from './views/punctuation.js'
import qr from './views/qr.js'
import redact from './views/redact.js'
import regex from './views/regex.js'
import semver from './views/semver.js'
import sql from './views/sql.js'
import sshkey from './views/sshkey.js'
import stats from './views/stats.js'
import time from './views/time.js'
import toml from './views/toml.js'
import tokens from './views/tokens.js'
import totp from './views/totp.js'
import transform from './views/transform.js'
import types from './views/types.js'
import units from './views/units.js'
import url from './views/url.js'
import useragent from './views/useragent.js'
import xml from './views/xml.js'
import unicode from './views/unicode.js'
import yaml from './views/yaml.js'

export const GROUPS = ['Inspect', 'Encode', 'Convert', 'Format', 'Generate', 'Text']
export const GROUP_LABELS = { Inspect: '检查', Encode: '编码', Convert: '转换', Format: '格式化', Generate: '生成', Text: '文本', Results: '结果', Pinned: '已置顶', Recent: '最近使用' }

export const TOOLS = [
  jwt, cert, sshkey, useragent, time, cron, semver, http, ports, cidr, chars,
  unicode, base64, image, url, escape,
  yaml, toml, csv, env, docker, types, curl, jsx, cssunits, units, color, number, binary, ascii, chmod,
  json, jsondiff, jsonpath, sql, xml, ansi,
  password, ids, totp, hash, bcrypt, mock, qr,
  redact, tokens, transform, changeCase, regex, diff, lines, punctuation, stats
]

/** Tools whose title, description or keywords contain every word of the query. */
export function searchTools(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return TOOLS
  const phrase = words.join(' ')
  // A tool named exactly what was typed comes first, then names that start with it.
  const rank = (tool) => {
    const title = tool.title.toLowerCase()
    return title === phrase || tool.id === phrase ? 0 : title.startsWith(phrase) ? 1 : 2
  }
  return TOOLS.filter((tool) => {
    const haystack = [tool.title, tool.description, GROUP_LABELS[tool.group], tool.id, ...tool.keywords].join(' ').toLowerCase()
    return words.every((word) => haystack.includes(word))
  }).sort((a, b) => rank(a) - rank(b))
}
