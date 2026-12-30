# Locale

Locale allows developers to manually register translations of text and get information about languages. It was designed to simplify the process of including manually-curated translations in projects and mitigate the need for automatic translations such as those provided by the Translate extension.

> [!NOTE]
> Many of these blocks use JSON, a format for storing data in key-value pairs. The JSON extension will make these blocks much easier to use, especially for beginners.
>
> Additionally, many blocks take a language code as an input.
> A list of ISO 639-1 language codes can be found [here](https://www.w3schools.com/tags/ref_language_codes.asp).
> You can also use the blocks in the **Language Code ⇆ Name Conversions** section of Locale.

## Working With Translation Information

The first step to translating text is _having_ the translations. These blocks allow you to register translations of text to be used later.

Translation information is stored in the project file, but it is recommended to always have the translation registration blocks in the project.

### Global Translations

If you want to register all of your translations within the same block, you can use:
```scratch
set global translation information to JSON [{}] ::#2a5fa0
```

In the input, use JSON in the following format to register translations:
```json
{
  "language-code": {
    "text in your language": "translation in other language",
    "more text in your language": "another translation in other language"
  },
  "other-language-code": {
    "even more text in your language": "blah blah blah"
  }
}
```

If you need to merge the existing the existing information with something new, use this block:

```scratch
merge current translation information with JSON [{}] ::#2a5fa0
```

This block uses the newly-provided JSON to update the existing global translation information by keeping the information that only exists in the original object and adding the new object's values from there. Keys from both objects will use the new values.

You can get the global information with this block:
```scratch
(get global translation information ::#2a5fa0)
```

For an array of all languages that can be translated to, use:
```scratch
(all languages that can be translated to ::#2a5fa0)
```

### Per-Language Translations

Sometimes, you might want to register all of the translations, one language at a time. For this, you can use:
```scratch
set translations for language code [es] to JSON [{}] ::#2a5fa0
```

In this block, the first input is the language code, and the second input is the JSON. 
The JSON follows a similar format to last time, but, since you're defining the language code somewhere else, that part isn't needed.

```json
{
  "text in your language": "translation in other language",
  "more text in your language": "another translation in other language"
}
```

To remove the translation information for a language, use this block:
```scratch
delete language code [es] ::#2a5fa0
```

To merge per-language translation information, use this block:

```scratch
merge current translations for language code [es] with JSON [{}] ::#2a5fa0
```

This block is similar to the previous merge block, but for a specific language rather than all of them. The first input is the language code, and the second is the JSON to merge.

You can get per-language information with this block:
```scratch
(get translations for language code [es] ::#2a5fa0)
```

### Per-Word Translations

If you only want to register one translation with a block, you can use:
```scratch
set translation for [Hello, World!] in language code [es] to [¡Hola, mundo!] ::#2a5fa0
```

Here, the first input is the text in your language (or an ID), the second is the language code, and the third is the translation.
You don't need to know JSON for this block, since it does everything for you.


## Language Codes

Locale also features various blocks to help you _find_ language codes.

### Preferred Languages

Many of these blocks are for the languages preferred by the user. These can be used to determine what language to translate to.

```scratch
(get user's current language code ::#2a5fa0)
```

If it's available, this block uses the language TurboWarp (or any other Scratch mod) is set to. However, if that information isn't available, like in packaged projects, the highest-priority language set by the browser is used.

```scratch
(get user's preferred language array ::#2a5fa0)
```

This block gets all languages preferred by the user as an array. It pulls both from the browser and, if available, TurboWarp.

```scratch
<does the user prefer language code [es]? ::#2a5fa0>
```

This block returns true if the afformentioned preferred language array contains the specified language code, or false otherwise.

```scratch
(preferred languages that can be translated to ::#2a5fa0)
```

This block returns an array of language codes that are both preferred by the user and have registered translations.

### Language Code ⇆ Name Conversions

Sometimes, you might want to get the name from a language code or the code from a name. These blocks support the same languages as the Translate extension.

```scratch
(name of language with code [es v] ::#2a5fa0)
```

This block returns the name associated with the language code in the current language.

```scratch
(name of language with code [es v] in [Spanish v] ::#2a5fa0)
```

This block returns the name associated with the language code in the specified language.

```scratch
(code of language with name [Spanish v] ::#2a5fa0)
```

This block returns the language code of the specified language. The language's name can be in **any** language supported by the extension, not just the current one or its native name.

## Translating Text

The last block you should know about is the translate block. It's what actually gets the translation to be used in the project.

```scratch
(translate [Hello, world!] to language code [es] ::#2a5fa0)
```

This block uses the information set by the blocks in the **Working With Translation Information** section of this documentation to actually translate the text. If the specified text has no translation in that language, the input will be used instead. This is to prevent errors and projects with completely blank strings. In this case, an untranslated language is better than none.

```scratch
(attempted translations as strings ::#2a5fa0)
```

This block returns every piece of text that has had a translation block used on it as an array of strings since the most recent green flag click. It's useful for providing translators with all strings that can be translated, including ones that have already been completed.

```scratch
(attempted translations as objects ::#2a5fa0)
```

This block is the same as the above but it provides the text being translated *and* the language being translated to in the form of an object.

```scratch
(failed translations as strings ::#2a5fa0)
```

This block returns every translation that has failed since the most recent green flag click. It's useful for providing translators with strings that still need to be translated.

```scratch
(failed translations as objects ::#2a5fa0)
```

This block is the same as the above but it provides the text being translated, the language being translated to, and the error message that explains why the translation failed.

### Expressions

The placeholder translate block allows the usage of expressions within square brackets (`[` and `]`). Variables can be provided as a JSON dictionary into the variables argument.

```scratch
(placeholder translate [Hello, world!] to language code [es] with variables [{}] ::#2a5fa0)
```

Expressions can be used in various ways (e.g. pluralization rules).

---

> [!NOTE]
> Expressions are stack-oriented; see [RPN](https://en.wikipedia.org/wiki/Reverse_Polish_notation) and [stack-oriented programming](https://en.wikipedia.org/wiki/Stack-oriented_programming) for more info.
> This may change in the future.

Basic usage of expressions includes replacing an expression with the value of a variable.
```scratch
(placeholder translate [I have \[apples\] apple(s)!] to language code [es] with variables [{"apples": 1}] ::#2a5fa0)
```

In this case, `[apples]` will resolve to `1`.

#### Numbers

Numbers are any of the [positive reals](https://en.wikipedia.org/wiki/Positive_real_numbers), including `0`.
Negative numbers require a workaround, as expressions treat `-` as an operator: `0 1-` -> `-1`.

##### Booleans

Booleans are abstracted into a binary number value; `true` is represented with `1`, and `false` is represented with `0`.

#### Lists and Dictionaries

Lists are sets of items. Dictionaries are sets of both items and the keys that refer to those items.
A list may be a set containing the items `1`, `2`, and `3`. A dictionary may be a set of `foo` whose value is `bar`.

A list is declared between parentheses (`(` and `)`). A dictionary is declared between curly braces (`{` and `}`)
A list can be declared as `(1 2 3)`. A dictionary can be declared as `{"foo" "bar"}`.

#### Operators

Operators can consume values on the stack and, optionally, push to the stack.

Arithmetic operators:
| Operator | Function                                                            | Example(s)                            |
|----------|---------------------------------------------------------------------|---------------------------------------|
| `+`      | Adds or joins two values                                            | `1 1 +` -> `2`; `'1' '1' +` -> `'11'` |
| `-`      | Subtracts two values                                                | `5 2 -` -> `3`                        |
| `*`      | Multiplies two values                                               | `5 2 *` -> `10`                       |
| `/`      | Divides two values                                                  | `5 2 /` -> `2.5`                      |
| `%`      | Remainder of a division of two values                               | `5 2 %` -> `1`                        |
| `**`     | Exponentiation of one value to another's power                      | `5 2 **` -> `25`                      |
| `~`      | [Inversion](https://en.wikipedia.org/wiki/Bit_inversion) of a value | `2~` -> `-3`                          |

Equality operators:
| Operator | Function                                                  | Example(s)                             |
|----------|-----------------------------------------------------------|----------------------------------------|
| `=`      | Sets a variable's value                                   | `apples 1 =` sets `apples` to `1`      |
| `==`     | Checks if two values are loosely equal                    | `1 1 ==` and `1 "1" ==` are `true`     |
| `===`    | Checks if two values are strictly equal                   | `1 "1" ===` is `false`                 |
| `!=`     | Checks if two values are **not** loosely equal            | `1 1 !=` and `1 "1" !=` are `false`    |
| `!==`    | Checks if two values are **not** strictly equal           | `1 "1" !==` is `true`                  |
| `<`      | Checks if a value is less than another                    | `5 10 <` is `true`; `1 1 <` is `false` |
| `<=`     | Checks if a value is less than **or** equal to another    | `1 1 <=` is `true`                     |
| `>`      | Checks if a value is greater than another                 | `10 5 >` is `true`; `1 1 >` is `false` |
| `>=`     | Checks if a value is greater than **or** equal to another | `1 1 >=` is `true`                     |

> [!NOTE]
> For more info on loose equality and strict equality, see: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness

Logical operators:
| Operator | Function                                               | Example(s)                                                  |
|----------|--------------------------------------------------------|-------------------------------------------------------------|
| `!`      | Logical NOT; `true` becomes `false` and vice versa     | `1!` is `false` and `0!` is `true`                          |
| `&`      | Logical AND; `true` only if both values are `true`     | `1 1 &` is `true` and `1 0 &` is `false`                    |
| `^`      | Logical XOR; `true` if only one value is `true`        | `1 1 ^` is `false` and `1 0 ^` is `true`                    |
| `&&`     | If the first value is `true`, return the other         | `1 5 &&` -> `5`; `0 8 &&` -> `0`                            |
| `\|\|`   | If the first value is `false`, return the other        | `0 5 \|\|` -> `5`; `1 2 \|\|` -> `1`                        |
| `??`     | If the first value is `null`, return the other         | `0 10 ??` -> `0`; `var 5 ??` -> `5` (if `var` is undefined) |
| `?:`     | [Ternary operator](https://en.wikipedia.org/wiki/%3F:) | `1 2 3 ?:` -> `2`; `0 "a" "b' ?:` -> `"b"`                  |

> [!IMPORTANT]
> The ternary operator is not to be confused with the [Elvis operator](https://en.wikipedia.org/wiki/Elvis_operator).

## Configuration

Locale also provides some configuration blocks to read and write to some settings that change the way translations work.

```scratch
(get configuration ::#2a5fa0)
```

This block returns all configuration information as an object.

```scratch
set Boolean configuration [... v] to [true v] ::#2a5fa0
```

This block sets a configuration key to a Boolean (true or false) value. The keys that can be set will be covered later.

```scratch
<get Boolean configuration [... v] ::#2a5fa0>
```

This block gets a Boolean configuration value.

```scratch
set string configuration [... v] to [...] ::#2a5fa0
```

This block sets a configuration key to a string (text) value. The keys that can be set will be covered later.

```scratch
(get string configuration [... v] ::#2a5fa0)
```

This block sets a string configuration value.

### Boolean Values

| Display Name               | Internal Name      | Default Value | Description                                                                                    |
|----------------------------|--------------------|---------------|------------------------------------------------------------------------------------------------|
| error on translation fail? | `throwErrorOnFail` | `false`       | When a translation fails, return the error that occurred instead of falling back to the input. |

### String Values

| Display Name                          | Internal Name      | Default Value | Description                                                                                                                                                              |
|---------------------------------------|--------------------|---------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| special translation prefix            | `specialPrefix`    | `_`           | Prefix that denotes a special translation that contains a non-string value (e.g. objects or arrays). Useful when you have a specific data format that your code expects. |
| special translation fallback language | `specialFallback`  | `en`          | Language that a special translation falls back to; useful when you still need a value. `throwErrorOnFail` takes priority.                                                |

## Example

This is an example of a simple project that uses the Locale extension:

```scratch
when gf clicked
set translation for [Hello, World!] in language code [en] to [Hello, world!] ::#2a5fa0 // en is the language code for English.
set translation for [Hello, World!] in language code [es] to [¡Hola, mundo!] ::#2a5fa0 // es is the language code for Spanish.
set [language v] to (item (1) of array  (preferred languages that can be translated to ::#2a5fa0) ::#3271d0) // The `item () of array` block is from the JSON extension.
say (translate [Hello, world!] to language code (language ::variables) ::#2a5fa0) for (2) secs
```
