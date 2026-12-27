import type {PyError} from './engine.ts';

/* Plain words for the errors beginners meet most. The real message is always shown next to it. */
export function friendly(e: PyError): [string, string] {
  const m = e.message;
  const quoted = m.match(/'([^']+)'/)?.[1] ?? '';
  switch (e.type) {
    case 'IndentationError':
    case 'TabError': return ['The spaces at the start of this line do not line up. Everything inside a function or an if needs 4 spaces more.', 'line-এর শুরুর ফাঁকা জায়গা ঠিক নেই। Function বা if-এর ভেতরের সবকিছু ৪ space ভেতরে থাকবে।'];
    case 'SyntaxError': return ['Python cannot read this line. Look for a missing quote, bracket, comma or colon, here or on the line above.', 'এই line-টা Python পড়তে পারছে না। এখানে বা ঠিক উপরের line-এ quote, bracket, comma বা colon বাদ পড়েছে কি না দেখো।'];
    case 'NameError': return [`Python does not know "${quoted}". Is it spelled right, and imported?`, `"${quoted}" কী, Python জানে না। বানান ঠিক আছে? import করেছ?`];
    case 'ImportError': return [`This import was not found: ${m.split(' (')[0]}. Check the spelling and whether that file defines it.`, `Import-টা পাওয়া যায়নি: ${m.split(' (')[0]}। বানান দেখো, আর ওই file-এ জিনিসটা আছে কি না দেখো।`];
    case 'ModuleNotFoundError': return [`There is no file or package called "${quoted}".`, `"${quoted}" নামে কোনো file বা package নেই।`];
    case 'TemplateNotFound': return [`Flask looked for ${m} and it is not there.`, `Flask ${m} খুঁজেছে, কিন্তু পায়নি।`];
    case 'TemplateSyntaxError': return ['Jinja cannot read this template. Every {% if %} and {% for %} needs its own end tag.', 'Jinja এই template পড়তে পারছে না। প্রতিটা {% if %} আর {% for %}-এর নিজের end tag লাগে।'];
    case 'UndefinedError': return [`The template uses something Python did not send: ${m}. Check render_template(...).`, `Template এমন কিছু চাইছে যেটা Python পাঠায়নি: ${m}। render_template(...) দেখো।`];
    case 'BuildError': return [`url_for did not find a function called ${quoted}. It wants the function name, not the address.`, `url_for ${quoted} নামে কোনো function পায়নি। এখানে address না, function-এর নাম দিতে হয়।`];
    case 'BadRequestKeyError': return ['The form did not send this key. The name="..." in the HTML and the word in request.form[...] must be the same.', 'Form থেকে এই নামে কিছু আসেনি। HTML-এর name="..." আর request.form[...]-এর শব্দটা একই হতে হবে।'];
    case 'OperationalError': return [/no such column/.test(m) ? 'This column is not in the table. After changing the schema, the old campus.db must go.' : /no such table/.test(m) ? 'This table does not exist yet. Is it in SCHEMA, and is init_db() called?' : 'SQLite cannot understand this SQL. Check commas, brackets and spelling.',
      /no such column/.test(m) ? 'এই column table-এ নেই। Schema বদলালে পুরোনো campus.db মুছে ফেলতে হয়।' : /no such table/.test(m) ? 'এই table এখনো নেই। SCHEMA-তে লিখেছ? init_db() call হচ্ছে?' : 'SQLite এই SQL বুঝতে পারছে না। comma, bracket আর বানান দেখো।'];
    case 'IntegrityError': return ['The table refused this row because it breaks one of its rules (UNIQUE, NOT NULL or CHECK).', 'Table এই row নেয়নি, কারণ তার কোনো একটা নিয়ম ভেঙেছে (UNIQUE, NOT NULL বা CHECK)।'];
    case 'ProgrammingError': return ['The number of ? marks and the number of values are different. One value still needs a comma: (name,)', '? আর value-এর number মিলছে না। একটা value হলেও comma লাগে: (name,)'];
    case 'AttributeError': return [/NoneType/.test(m) ? 'You asked something of None. The step before found nothing. Check for None first.' : `This object has no "${m.split("'").at(-2) ?? ''}". Is it spelled right, and written inside the class?`,
      /NoneType/.test(m) ? 'None-এর কাছে কিছু চেয়েছ। মানে আগের step-এ কিছু পাওয়া যায়নি। আগে None কি না দেখো।' : `এই object-এ "${m.split("'").at(-2) ?? ''}" নেই। বানান ঠিক আছে? Class-এর ভেতরে লেখা?`];
    case 'TypeError': return [/abstract/.test(m) ? 'This class still has an abstract method that nobody wrote.' : /did not return a valid response/.test(m) ? 'The view function returned nothing. A route must return something.' : /argument/.test(m) ? 'The function got too many or too few arguments. Did you forget self?' : 'Two things of the wrong type met here.',
      /abstract/.test(m) ? 'এই class-এ একটা abstract method এখনো লেখা হয়নি।' : /did not return a valid response/.test(m) ? 'Function কিছু return করেনি। Route-কে কিছু একটা return করতেই হয়।' : /argument/.test(m) ? 'Function বেশি বা কম argument পেয়েছে। self বাদ পড়েনি তো?' : 'এখানে দুই ধরনের জিনিস মিলছে না।'];
    case 'KeyError': return [`There is no key ${m} here.`, `এখানে ${m} নামে কোনো key নেই।`];
    case 'AssertionError': return /View function mapping|overwriting/.test(m) ? ['Two routes use the same function name. Every function needs its own name.', 'দুইটা route-এর function-এর নাম একই। প্রতিটার আলাদা নাম লাগবে।'] : ['Something here is not as Flask expects.', 'এখানে কিছু একটা Flask-এর নিয়মমতো নেই।'];
    case 'Timeout': return ['This ran for more than 20 seconds, so I stopped it and restarted Python. Is there a loop that never ends?', 'এটা ২০ সেকেন্ডের বেশি চলছিল, তাই থামিয়ে Python আবার চালু করেছি। কোনো loop কি শেষ হচ্ছে না?'];
    case 'CoinError': return ['One of your own coin rules said no. That is exactly its job.', 'তোমার নিজের বানানো coin-এর নিয়ম "না" বলেছে। এটাই তো তার কাজ।'];
    default: return ['Python stopped here. Read the last line of the message first.', 'Python এখানে থেমে গেছে। আগে message-এর শেষ line-টা পড়ো।'];
  }
}
