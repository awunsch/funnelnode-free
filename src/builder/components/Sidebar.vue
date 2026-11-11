<template>
  <aside class="wpfb-sidebar" :style="{ width: `${width}px`, flexBasis: `${width}px` }">
    <button
      type="button"
      class="wpfb-sidebar__resizer"
      :class="{ 'is-dragging': resizing }"
      role="separator"
      aria-orientation="vertical"
      :aria-label="t('resize_sidebar')"
      :aria-valuenow="width"
      :aria-valuemin="MIN_WIDTH"
      :aria-valuemax="MAX_WIDTH"
      @pointerdown="startResize"
      @dblclick="resetWidth"
      @keydown.left.prevent="nudge(16)"
      @keydown.right.prevent="nudge(-16)"
    >
      <span class="wpfb-sidebar__grip" aria-hidden="true">
        <i class="ti ti-grip-vertical"></i>
      </span>
    </button>

    <div v-if="edge" class="panel">
      <header class="panel-head">
        <span class="panel-head__icon panel-head__icon--edge">
          <i class="ti ti-route" aria-hidden="true"></i>
        </span>
        <span class="panel-head__name">{{ t('connection') }}</span>
      </header>

      <div class="panel-body">
        <div class="acc-body acc-body--edge">
          <div class="edge-route">
            <span class="edge-route__node">{{ edgeSourceLabel }}</span>
            <i class="ti ti-arrow-narrow-right" aria-hidden="true"></i>
            <span class="edge-route__node">{{ edgeTargetLabel }}</span>
          </div>

          <p v-if="edgeOptionBinding" class="hint">
            <i class="ti ti-arrows-split-2" aria-hidden="true"></i>
            {{ tf('edge_bound', edgeOptionBinding) }}
          </p>

          <ProTeaser
            v-else-if="condType && !isPro"
            compact
            :feature="t('with_condition')"
            :text="t('conditions_free_hint')"
          />

          <template v-else-if="condType">
            <div class="field">
              <label>{{ t('path_logic') }}</label>
              <FbSegmented
                :model-value="edgeMode"
                :options="[
                  { label: t('always'), value: 'always' },
                  { label: t('with_condition'), value: 'cond' },
                ]"
                :aria-label="t('path_logic')"
                @update:model-value="setEdgeMode"
              />
            </div>

            <template v-if="cond">
              <div class="zone">
                <span class="zone__word">{{ t('mapping_if') }}</span>
                <p class="edge-check">{{ condSubjectLabel }}</p>
                <div class="zone__row">
                  <FbSelect
                    v-model="cond.operator"
                    :options="operatorOptions"
                    :aria-label="t('operator')"
                    :class="{ zone__span: cond.operator === 'between' }"
                  />
                  <FbSelect
                    v-if="cond.operator !== 'between' && condType === 'choice'"
                    v-model="cond.value"
                    :options="choiceValueOptions"
                    :aria-label="t('compare_value')"
                  />
                  <FbNumber
                    v-else-if="cond.operator !== 'between' && (condType === 'calc' || condType === 'input-number')"
                    v-model="cond.value"
                    :aria-label="t('compare_value')"
                  />
                  <FbInput
                    v-else-if="cond.operator !== 'between'"
                    v-model="cond.value"
                    :aria-label="t('compare_value')"
                  />
                </div>
                <div v-if="cond.operator === 'between'" class="zone__row zone__row--range">
                  <FbNumber v-model="cond.value" :aria-label="t('range_from')" />
                  <span class="zone__join">{{ t('range_and') }}</span>
                  <FbNumber v-model="cond.value2" :aria-label="t('range_to')" />
                </div>
              </div>
              <div class="zone">
                <span class="zone__word">{{ t('logic_then') }}</span>
                <p class="zone__sentence">{{ t('edge_then_sentence') }}</p>
              </div>
            </template>

            <p class="hint">{{ t('cond_priority_hint') }}</p>
          </template>

          <p v-else class="hint">{{ t('no_condition_hint') }}</p>
        </div>
      </div>

      <div class="panel-foot">
        <FbButton variant="danger" size="sm" icon="ti-trash" @click="removeSelectedEdge">{{ t('delete_connection') }}</FbButton>
      </div>
    </div>

    <FunnelSettings v-else-if="ui.settingsOpen" />

    <div v-else-if="multiSelectedCount > 1" class="empty">
      <i class="ti ti-select-all" aria-hidden="true"></i>
      <p class="hint">{{ tf('multi_selected', String(multiSelectedCount)) }}</p>
      <p class="hint">{{ t('multi_selected_hint') }}</p>
    </div>

    <div v-else-if="!node" class="empty">
      <i class="ti ti-click" aria-hidden="true"></i>
      <p class="hint">{{ t('select_step_hint') }}</p>
      <p class="hint">{{ t('selection_tip') }}</p>
    </div>

    <div v-else class="panel">
      <header class="panel-head">
        <span class="panel-head__icon" :style="{ background: accentSoft, color: accent }">
          <i :class="['ti', stepIcon]" aria-hidden="true"></i>
        </span>
        <span class="panel-head__name">{{ node.data.label || stepLabel }}</span>
      </header>

      <div class="panel-body">
        <button class="acc-head" type="button" @click="open.inhalt = !open.inhalt">
          <i :class="['ti', open.inhalt ? 'ti-chevron-down' : 'ti-chevron-right']" aria-hidden="true"></i>{{ t('section_content') }}
        </button>
        <div v-show="open.inhalt" class="acc-body">
          <div class="field">
            <label>{{ t('label') }}</label>
            <FbInput v-model="node.data.label" />
          </div>

          <template v-if="node.type === 'welcome'">
            <div class="field"><label>{{ t('headline') }}</label><FbTokenText :key="`h-${node.id}`" v-model="cfg.headline" :tokens="textPlaceholders" /></div>
            <div class="field"><label>{{ t('subtext') }}</label><FbTokenText :key="`s-${node.id}`" v-model="cfg.subtext" :tokens="textPlaceholders" multiline /></div>
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />
            <div class="field"><label>{{ t('button_text') }}</label><FbInput v-model="cfg.button_text" /></div>
            <div class="field">
              <label>{{ t('header_image') }}</label>
              <ImagePicker v-model="cfg.image_url" :title="t('choose_header_image')" />
            </div>

            <hr />
            <template v-if="VideoSettings && isPro">
              <VideoSettings :config="cfg" />
              <p v-if="cfg.video?.type && cfg.video.type !== 'none'" class="hint">{{ t('video_replaces_image_hint') }}</p>
            </template>
            <ProTeaser v-else compact :feature="t('video_label')" />

            <hr />
            <TrustNoteSettings :config="cfg" />
          </template>

          <template v-else-if="node.type === 'choice'">
            <div class="field"><label>{{ t('question') }}</label><FbTokenText :key="`q-${node.id}`" v-model="cfg.question" :tokens="textPlaceholders" multiline /></div>
            <div class="field"><label>{{ t('subtext') }}</label><FbTokenText :key="`s-${node.id}`" v-model="cfg.subtext" :tokens="textPlaceholders" multiline /></div>
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />
            <FbToggle
              :model-value="cfg.multiple"
              :label="t('allow_multiple')"
              :description="t('multiple_no_branching')"
              @update:model-value="setMultiple"
            />
            <FbToggle :model-value="cfg.required !== false" :label="t('required_question')" @update:model-value="(v) => (cfg.required = v)" />
            <div class="field">
              <label>{{ t('display') }}</label>
              <FbSegmented v-model="cfg.display" :options="displayOptions" :aria-label="t('display')" />
            </div>
            <div v-if="cfg.display !== 'image'" class="field">
              <label>{{ t('layout_label') }}</label>
              <FbSegmented
                :model-value="cfg.layout || 'list'"
                :options="layoutOptions"
                :aria-label="t('layout_label')"
                @update:model-value="(v) => (cfg.layout = v)"
              />
            </div>

            <div class="list-head"><span>{{ t('answer_options') }}</span><FbButton variant="ghost" size="sm" icon="ti-plus" @click="addOption">{{ t('add') }}</FbButton></div>
            <VueDraggable
              v-model="cfg.options"
              :animation="150"
              handle=".drag-handle"
              ghost-class="option-ghost"
              class="wpfb-options"
            >
              <div v-for="(item, index) in cfg.options" :key="item.id" class="option-item">
                <div class="option-main">
                  <span class="drag-handle" :title="t('drag_to_reorder')">⠿</span>
                  <FbInput v-model="item.label" :placeholder="t('label')" />
                  <FbButton variant="danger" size="sm" icon="ti-x" :aria-label="t('remove_option')" @click="removeOption(index)" />
                </div>

                <FbInput
                  v-model="item.description"
                  :placeholder="t('option_description_placeholder')"
                  :aria-label="t('option_description')"
                />

                <ImagePicker v-if="cfg.display === 'image'" v-model="item.image_url" :title="t('choose_option_image')" />

                <FbIconPicker v-if="cfg.display === 'icon'" v-model="item.icon" />

                <div v-if="cfg.scoring_enabled" class="score-line">
                  <label>{{ t('points') }}</label>
                  <FbNumber v-model="item.score" />
                </div>
              </div>
            </VueDraggable>

            <hr />
            <FbToggle v-model="cfg.scoring_enabled" :label="t('enable_scoring')" />
            <p v-if="cfg.scoring_enabled" class="hint">{{ t('scoring_hint') }}</p>
          </template>

          <template v-else-if="node.type === 'input'">
            <div class="field"><label>{{ t('question') }}</label><FbTokenText :key="`q-${node.id}`" v-model="cfg.question" :tokens="textPlaceholders" multiline /></div>
            <div class="field"><label>{{ t('subtext') }}</label><FbTokenText :key="`s-${node.id}`" v-model="cfg.subtext" :tokens="textPlaceholders" multiline /></div>
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />
            <div class="field">
              <label>{{ t('field_type') }}</label>
              <FbSelect v-model="cfg.field_type" :options="inputFieldTypes" />
            </div>
            <div class="field"><label>{{ t('placeholder') }}</label><FbInput v-model="cfg.placeholder" /></div>
            <FbToggle v-model="cfg.required" :label="t('required_field')" />
            <div v-if="cfg.field_type === 'phone'" class="field">
              <label>{{ t('phone_default_country') }}</label>
              <FbSelect
                :model-value="cfg.default_country || 'DE'"
                :options="phoneCountryOptions"
                @update:model-value="(v) => (cfg.default_country = v)"
              />
              <p class="hint">{{ t('phone_default_country_hint') }}</p>
            </div>
            <FbToggle
              v-if="cfg.field_type === 'number'"
              :model-value="!!cfg.use_in_calc"
              :label="t('use_in_calc')"
              :description="t('use_in_calc_hint')"
              @update:model-value="(v) => (cfg.use_in_calc = v)"
            />
            <template v-if="cfg.field_type === 'number'">
              <div class="zone__row">
                <div class="field">
                  <label>{{ t('digits_min') }}</label>
                  <FbNumber
                    :model-value="Number(cfg.min_length) || 0"
                    :min="0"
                    :max="DIGIT_MAX"
                    zero-empty
                    :placeholder="t('digits_unlimited')"
                    @update:model-value="(v) => setDigitLimit(cfg, 'min_length', v)"
                  />
                </div>
                <div class="field">
                  <label>{{ t('digits_max') }}</label>
                  <FbNumber
                    :model-value="Number(cfg.max_length) || 0"
                    :min="0"
                    :max="DIGIT_MAX"
                    zero-empty
                    :placeholder="t('digits_unlimited')"
                    @update:model-value="(v) => setDigitLimit(cfg, 'max_length', v)"
                  />
                </div>
              </div>
              <p class="hint">{{ t('digits_hint') }}</p>
            </template>
            <div v-if="AUTOFILL_TYPES.includes(cfg.field_type || 'text')" class="field">
              <label>{{ t('autofill_label') }}</label>
              <FbSelect
                :model-value="cfg.autocomplete || ''"
                :options="autofillOptionsFor(cfg.field_type || 'text')"
                @update:model-value="(v) => (cfg.autocomplete = v)"
              />
              <p class="hint">{{ t('autofill_hint') }}</p>
            </div>
          </template>

          <template v-else-if="node.type === 'form'">
            <div class="field"><label>{{ t('headline') }}</label><FbTokenText :key="`h-${node.id}`" v-model="cfg.headline" :tokens="textPlaceholders" /></div>
            <div class="field"><label>{{ t('subtext') }}</label><FbTokenText :key="`s-${node.id}`" v-model="cfg.subtext" :tokens="textPlaceholders" multiline /></div>
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />
            <div class="field"><label>{{ t('submit_button') }}</label><FbInput v-model="cfg.submit_text" /></div>
            <FbToggle
              v-if="isPro"
              :model-value="cfg.is_conversion === true"
              :label="t('is_conversion_label')"
              :description="t('is_conversion_hint')"
              @update:model-value="(v) => (cfg.is_conversion = v)"
            />
            <ProTeaser
              v-else
              compact
              :feature="t('is_conversion_label')"
              :text="formHasFollowUp ? t('conversion_free_hint') : t('is_conversion_hint')"
            />
            <FbToggle
              :model-value="cfg.show_back !== false"
              :label="t('show_back_label')"
              @update:model-value="(v) => (cfg.show_back = v)"
            />

            <div class="list-head"><span>{{ t('form_fields') }}</span><FbButton variant="ghost" size="sm" icon="ti-plus" @click="addField">{{ t('add') }}</FbButton></div>
            <VueDraggable
              v-model="cfg.fields"
              :animation="150"
              handle=".drag-handle"
              ghost-class="option-ghost"
              class="wpfb-options"
            >
            <div v-for="(f, i) in cfg.fields" :key="f.id" class="option-item">
              <div class="option-main">
                <span class="drag-handle" :title="t('drag_to_reorder')">⠿</span>
                <FbInput v-model="f.label" :placeholder="t('label')" />
                <FbButton variant="danger" size="sm" icon="ti-x" :aria-label="t('remove_field')" @click="removeField(i)" />
              </div>
              <FbSelect :model-value="f.type" :options="formFieldTypes" @update:model-value="setFieldType(f, $event)" />
              <div v-if="PLACEHOLDER_TYPES.includes(f.type)" class="field">
                <label>{{ t('placeholder') }}</label>
                <FbInput v-model="f.placeholder" />
              </div>
              <FbToggle
                :model-value="f.type === 'consent' ? true : !!f.required"
                :label="t('required_field')"
                :description="f.type === 'consent' ? t('consent_required_hint') : t('optional_marked_hint')"
                :disabled="f.type === 'consent'"
                @update:model-value="(v) => (f.required = v)"
              />
              <template v-if="f.type === 'consent'">
                <div class="field">
                  <label>{{ t('consent_text_label') }}</label>
                  <FbTextarea v-model="f.consent_text" :rows="2" :placeholder="inheritedConsentText" />
                  <p class="hint">{{ t('consent_inherit_hint') }}</p>
                </div>
                <div class="field"><label>{{ t('link_label_label') }}</label><FbInput v-model="f.link_label" /></div>
                <div class="field">
                  <label>{{ t('link_target') }}</label>
                  <FbSegmented
                    :model-value="f.link_type || 'privacy'"
                    :options="linkTypeOptions"
                    :aria-label="t('link_target')"
                    @update:model-value="(v) => (f.link_type = v)"
                  />
                </div>
                <div v-if="f.link_type === 'custom'" class="field">
                  <label>{{ t('link_url_label') }}</label>
                  <FbInput v-model="f.link_url" placeholder="https://…" />
                </div>
                <p v-else class="hint">{{ t('privacy_link_hint') }}</p>
              </template>
              <FbToggle
                v-if="f.type === 'number'"
                :model-value="!!f.use_in_calc"
                :label="t('use_in_calc')"
                :description="t('use_in_calc_hint')"
                @update:model-value="(v) => (f.use_in_calc = v)"
              />
              <template v-if="f.type === 'number'">
                <div class="zone__row">
                  <div class="field">
                    <label>{{ t('digits_min') }}</label>
                    <FbNumber
                      :model-value="Number(f.min_length) || 0"
                      :min="0"
                      :max="DIGIT_MAX"
                      zero-empty
                      :placeholder="t('digits_unlimited')"
                      @update:model-value="(v) => setDigitLimit(f, 'min_length', v)"
                    />
                  </div>
                  <div class="field">
                    <label>{{ t('digits_max') }}</label>
                    <FbNumber
                      :model-value="Number(f.max_length) || 0"
                      :min="0"
                      :max="DIGIT_MAX"
                      zero-empty
                      :placeholder="t('digits_unlimited')"
                      @update:model-value="(v) => setDigitLimit(f, 'max_length', v)"
                    />
                  </div>
                </div>
                <p class="hint">{{ t('digits_hint') }}</p>
              </template>
              <div v-if="AUTOFILL_TYPES.includes(f.type || 'text')" class="field">
                <label>{{ t('autofill_label') }}</label>
                <FbSelect
                  :model-value="f.autocomplete || ''"
                  :options="autofillOptionsFor(f.type || 'text')"
                  @update:model-value="(v) => (f.autocomplete = v)"
                />
                <p class="hint">{{ t('autofill_hint') }}</p>
              </div>

              <div v-if="f.type === 'phone'" class="field">
                <label>{{ t('phone_default_country') }}</label>
                <FbSelect
                  :model-value="f.default_country || 'DE'"
                  :options="phoneCountryOptions"
                  @update:model-value="(v) => (f.default_country = v)"
                />
                <p class="hint">{{ t('phone_default_country_hint') }}</p>
              </div>

              <template v-if="f.type === 'hidden'">
                <div class="field">
                  <label>{{ t('hidden_source_label') }}</label>
                  <FbSegmented
                    :model-value="hiddenMode(f)"
                    :options="hiddenModeOptions"
                    :aria-label="t('hidden_source_label')"
                    @update:model-value="(v) => setHiddenMode(f, v)"
                  />
                </div>
                <div class="field">
                  <template v-if="hiddenMode(f) === 'param'">
                    <label>{{ t('hidden_param_label') }}</label>
                    <FbInput
                      :model-value="hiddenParam(f)"
                      placeholder="gclid"
                      @update:model-value="(v) => setHiddenParam(f, v)"
                    />
                    <div class="hidden-presets">
                      <button
                        v-for="preset in HIDDEN_PRESETS"
                        :key="preset"
                        type="button"
                        class="hidden-preset"
                        :class="{ 'is-on': hiddenParam(f) === preset }"
                        @click="setHiddenParam(f, preset)"
                      >{{ preset }}</button>
                    </div>
                    <p class="hint">{{ tf('hidden_param_hint', hiddenParam(f) || 'gclid') }}</p>
                  </template>
                  <template v-else>
                    <label>{{ t('hidden_text_label') }}</label>
                    <FbInput v-model="f.hidden_value" :placeholder="t('hidden_text_placeholder')" />
                    <p class="hint">{{ t('hidden_text_hint') }}</p>
                  </template>
                </div>
              </template>

              <template v-if="f.type === 'file'">
                <div class="field">
                  <label>{{ t('upload_types_label') }}</label>
                  <div class="upload-groups">
                    <button
                      v-for="group in uploadGroups"
                      :key="group.id"
                      type="button"
                      class="upload-group"
                      :class="{ 'is-on': groupState(f, group) !== 'off' }"
                      :aria-pressed="groupState(f, group) !== 'off'"
                      @click="toggleGroup(f, group)"
                    >
                      <i :class="['ti', group.icon]" aria-hidden="true"></i>
                      <span class="upload-group__name">{{ group.label }}</span>
                      <span class="upload-group__ext">{{ group.exts.join(', ') }}</span>
                    </button>
                  </div>
                  <p v-if="!acceptList(f).length" class="hint hint--warn">{{ t('upload_types_empty') }}</p>
                </div>
                <div class="zone__row">
                  <div class="field">
                    <label>{{ t('upload_max_files') }}</label>
                    <FbNumber
                      :model-value="Number(f.max_files) || 1"
                      :min="1"
                      :max="10"
                      @update:model-value="(v) => (f.max_files = Math.min(10, Math.max(1, Number(v) || 1)))"
                    />
                  </div>
                  <div class="field">
                    <label>{{ t('upload_max_size') }}</label>
                    <FbNumber
                      :model-value="Number(f.max_size_mb) || 5"
                      :min="1"
                      :max="serverMaxMb"
                      @update:model-value="(v) => (f.max_size_mb = Math.min(serverMaxMb, Math.max(1, Number(v) || 5)))"
                    />
                  </div>
                </div>
                <p class="hint">{{ tf('upload_server_limit', String(serverMaxMb)) }}</p>
              </template>

              <template v-if="f.type === 'select'">
                <div class="field">
                  <label>{{ t('select_options_label') }}</label>
                  <FbTextarea
                    :model-value="selectOptionsText(f)"
                    :rows="4"
                    :placeholder="t('select_options_placeholder')"
                    @update:model-value="(v) => setSelectOptions(f, v)"
                  />
                  <p class="hint" :class="{ 'hint--warn': !(f.options ?? []).length }">
                    {{ (f.options ?? []).length ? t('select_options_hint') : t('select_options_empty') }}
                  </p>
                </div>
              </template>
            </div>
            </VueDraggable>

            <hr />
            <TrustNoteSettings :config="cfg" />
          </template>

          <template v-else-if="node.type === 'processing'">
            <div class="field"><label>{{ t('headline') }}</label><FbTokenText :key="`h-${node.id}`" v-model="cfg.headline" :tokens="textPlaceholders" /></div>
            <div class="field"><label>{{ t('subtext') }}</label><FbTokenText :key="`s-${node.id}`" v-model="cfg.subtext" :tokens="textPlaceholders" multiline /></div>
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />
            <div class="field">
              <label>{{ t('animation') }}</label>
              <FbSelect :model-value="cfg.animation" :options="animations" @update:model-value="setAnimation" />
            </div>
            <div class="field"><label>{{ t('duration_s') }}</label><FbNumber v-model="cfg.duration" :min="1" /></div>

            <template v-if="cfg.animation === 'steps'">
              <div class="list-head">
                <span>{{ t('processing_steps') }}</span>
                <FbButton variant="ghost" size="sm" icon="ti-plus" @click="addProcStep">{{ t('add') }}</FbButton>
              </div>
              <VueDraggable
                v-model="cfg.steps"
                :animation="150"
                handle=".drag-handle"
                ghost-class="option-ghost"
                class="wpfb-options"
              >
                <div v-for="(s, i) in cfg.steps" :key="s.id || i" class="option-item">
                  <div class="option-main">
                    <span class="drag-handle" :title="t('drag_to_reorder')">⠿</span>
                    <FbInput v-model="s.label" :placeholder="t('label')" />
                    <FbButton variant="danger" size="sm" icon="ti-x" :aria-label="t('remove')" @click="removeProcStep(i)" />
                  </div>
                </div>
              </VueDraggable>
            </template>
          </template>

          <template v-else-if="node.type === 'calculation'">
            <template v-if="FormulaEditor && OutputsEditor && isPro">
              <FormulaEditor :key="node.id" :config="cfg" :node-id="node.id" />
              <p class="hint">{{ tf('result_key_hint', cfg.result_key || 'result') }}</p>
              <hr />
              <OutputsEditor :key="`out-${node.id}`" :config="cfg" :node-id="node.id" />
            </template>
            <ProTeaser v-else :feature="t('step_calculation')" :text="t('pro_inactive_node')" />
          </template>

          <template v-else-if="node.type === 'mapping'">
            <MappingEditor v-if="MappingEditor && isPro" :key="node.id" :config="cfg" :node-id="node.id" />
            <ProTeaser v-else :feature="t('step_mapping')" :text="t('pro_inactive_node')" />
          </template>

          <ProTeaser
            v-else-if="node.type === 'abtest' && !isPro"
            :feature="t('step_abtest')"
            :text="t('pro_inactive_node')"
          />
          <template v-else-if="node.type === 'abtest'">
            <p class="hint">{{ t('abtest_editor_hint') }}</p>
            <div v-for="(variant, index) in cfg.variants" :key="variant.id" class="ab-variant">
              <FbInput v-model="variant.label" :placeholder="`${t('abtest_variant')} ${String.fromCharCode(65 + index)}`" />
              <FbNumber v-model="variant.weight" :min="0" :max="100" />
              <span class="ab-variant__pct">%</span>
              <FbButton
                v-if="cfg.variants.length > 2"
                variant="danger"
                size="sm"
                icon="ti-x"
                :aria-label="t('abtest_remove_variant')"
                @click="removeVariant(index)"
              />
            </div>
            <p class="hint" :class="{ 'ab-sum-warn': weightSum !== 100 }">
              {{ tf('abtest_sum', weightSum) }}
            </p>
            <FbButton
              v-if="cfg.variants.length < 4"
              variant="secondary"
              size="sm"
              icon="ti-plus"
              @click="addVariant"
            >
              {{ t('abtest_add_variant') }}
            </FbButton>
            <hr />
            <p class="hint">{{ t('abtest_routing_hint') }}</p>
          </template>

          <template v-else-if="node.type === 'result'">
            <ResultBlocksEditor
              :key="`blocks-${node.id}`"
              :config="cfg"
              :tokens="textPlaceholders"
              :has-next="resultHasNext"
            />
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />

            <hr />
            <VideoSettings v-if="VideoSettings && isPro" :config="cfg" />
            <ProTeaser v-else compact :feature="t('video_label')" />

            <hr />
            <template v-if="isPro">
              <FbToggle v-model="cfg.show_booking" :label="t('embed_calendar')" />
              <div v-if="cfg.show_booking" class="field"><label>{{ t('calendar_url') }}</label><FbInput v-model="cfg.booking_url" /></div>
            </template>
            <ProTeaser v-else compact :feature="t('embed_calendar')" />
            <FbToggle
              :model-value="cfg.show_restart !== false"
              :label="t('show_restart_label')"
              @update:model-value="(v) => (cfg.show_restart = v)"
            />
            <FbToggle
              :model-value="cfg.intermediate === true"
              :label="t('intermediate_label')"
              :description="t('intermediate_hint')"
              @update:model-value="(v) => (cfg.intermediate = v)"
            />
            <div v-if="!hasNextButtonBlock" class="field">
              <label>{{ t('next_button_label') }}</label>
              <FbInput v-model="cfg.next_button_text" :placeholder="t('next')" />
              <p class="hint">{{ t('next_button_hint') }}</p>
            </div>
          </template>

          <template v-else-if="node.type === 'link'">
            <div class="field"><label>{{ t('headline') }}</label><FbTokenText :key="`h-${node.id}`" v-model="cfg.headline" :tokens="textPlaceholders" /></div>
            <div class="field"><label>{{ t('subtext') }}</label><FbTokenText :key="`s-${node.id}`" v-model="cfg.subtext" :tokens="textPlaceholders" multiline /></div>
            <PlaceholderPalette v-if="textPlaceholders.length" :items="textPlaceholders" @insert="insertPlaceholder" />
            <div class="field"><label>{{ t('button_text') }}</label><FbInput v-model="cfg.button_text" /></div>
            <div class="field"><label>{{ t('link_url_label') }}</label><FbInput v-model="cfg.url" placeholder="https://…" /></div>
            <div class="field">
              <label>{{ t('link_window_label') }}</label>
              <FbSegmented
                :model-value="cfg.target === '_blank' ? '_blank' : '_self'"
                :options="[
                  { label: t('window_self'), value: '_self' },
                  { label: t('window_blank'), value: '_blank' },
                ]"
                :aria-label="t('link_window_label')"
                @update:model-value="(v) => (cfg.target = v)"
              />
            </div>
            <template v-if="cfg.target !== '_blank'">
              <FbToggle
                :model-value="cfg.auto_redirect === true"
                :label="t('auto_redirect_label')"
                :description="t('auto_redirect_hint')"
                @update:model-value="(v) => (cfg.auto_redirect = v)"
              />
              <div v-if="cfg.auto_redirect === true" class="field">
                <label>{{ t('redirect_delay_label') }}</label>
                <FbNumber :model-value="Number(cfg.redirect_delay) || 0" :min="0" :max="60" @update:model-value="(v) => (cfg.redirect_delay = v)" />
                <p class="hint">{{ t('redirect_delay_hint') }}</p>
              </div>
            </template>
            <p v-else class="hint">{{ t('blank_no_auto_hint') }}</p>
            <p class="hint">{{ t('link_step_hint') }}</p>
          </template>

        </div>
      </div>

      <div class="panel-foot">
        <FbButton variant="danger" size="sm" icon="ti-trash" @click="remove">{{ t('delete_step') }}</FbButton>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import { useUiStore } from '../stores/ui'
import { VueDraggable } from 'vue-draggable-plus'
import { STEP_LABELS, STEP_COLORS, STEP_COLORS_SOFT, STEP_ICONS, defaultConfig, shortId } from '../stepConfig'
import { AUTOFILL_TYPES, DIGIT_MAX, autofillOptionsFor } from '../fieldConfig'
import { edgeConditionType, defaultConditionFor } from '../composables/useEdgeCondition'
import { collectTextPlaceholders } from '../composables/usePlaceholders'
import ResultBlocksEditor from './ResultBlocksEditor.vue'
import { migrateResultConfig } from '../../shared/result-blocks.js'
import { t, tf, locale } from '../i18n'
import { PHONE_COUNTRIES } from '../../pro/renderer/data/phone-countries'
import { defineAsyncComponent } from 'vue'
import { isPro } from '../edition'
import { PRO_FIELD_TYPES } from '../fieldConfig'
import ProTeaser from './ProTeaser.vue'
import TrustNoteSettings from './TrustNoteSettings.vue'
import type { StepType } from '../types'
import ImagePicker from './ImagePicker.vue'
import FbIconPicker from './ui/FbIconPicker.vue'
import FbTokenText from './ui/FbTokenText.vue'
import PlaceholderPalette from './PlaceholderPalette.vue'
import FunnelSettings from './FunnelSettings.vue'
const FormulaEditor = __FB_PRO__ ? defineAsyncComponent(() => import('../../pro/builder/components/FormulaEditor.vue')) : null
const OutputsEditor = __FB_PRO__ ? defineAsyncComponent(() => import('../../pro/builder/components/OutputsEditor.vue')) : null
const MappingEditor = __FB_PRO__ ? defineAsyncComponent(() => import('../../pro/builder/components/MappingEditor.vue')) : null
const VideoSettings = __FB_PRO__ ? defineAsyncComponent(() => import('../../pro/builder/components/VideoSettings.vue')) : null
import { insertActiveToken } from '../composables/useTokenText'

const ui = useUiStore()
const { findNode, removeNodes, getNodes, getEdges, removeEdges, findEdge, getSelectedNodes } =
  useVueFlow('wpfb')

const multiSelectedCount = computed(() => getSelectedNodes.value.length)

const MIN_WIDTH = 300
const MAX_WIDTH = 1240
const DEFAULT_WIDTH = 470
const MIN_CANVAS = 280
const STORAGE_KEY = 'wpfb-sidebar-width'

function clampWidth(value: number): number {
  const room = Math.max(MIN_WIDTH, window.innerWidth - MIN_CANVAS)
  return Math.min(MAX_WIDTH, room, Math.max(MIN_WIDTH, Math.round(value)))
}

const storedWidth = Number(window.localStorage.getItem(STORAGE_KEY))
const width = ref(Number.isFinite(storedWidth) && storedWidth > 0 ? clampWidth(storedWidth) : DEFAULT_WIDTH)
const resizing = ref(false)

function persistWidth(): void {
  window.localStorage.setItem(STORAGE_KEY, String(width.value))
}

function startResize(event: PointerEvent): void {
  const startX = event.clientX
  const startWidth = width.value
  resizing.value = true
  document.body.classList.add('wpfb-resizing')

  const onMove = (e: PointerEvent): void => {
    width.value = clampWidth(startWidth + (startX - e.clientX))
  }
  const onUp = (): void => {
    resizing.value = false
    document.body.classList.remove('wpfb-resizing')
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    persistWidth()
  }

  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function resetWidth(): void {
  width.value = DEFAULT_WIDTH
  persistWidth()
}

function onWindowResize(): void {
  const clamped = clampWidth(width.value)
  if (clamped !== width.value) {
    width.value = clamped
  }
}

window.addEventListener('resize', onWindowResize)
onBeforeUnmount(() => window.removeEventListener('resize', onWindowResize))

function nudge(delta: number): void {
  width.value = clampWidth(width.value + delta)
  persistWidth()
}

const layoutOptions = [
  { label: t('layout_list'), value: 'list' },
  { label: t('layout_grid'), value: 'grid' },
]

const displayOptions = [
  { label: t('display_text'), value: 'text' },
  { label: t('display_image'), value: 'image' },
  { label: t('display_icon'), value: 'icon' },
]
const fieldTypeLabels: Record<string, string> = {
  text: t('ft_text'),
  email: t('ft_email'),
  phone: t('ft_phone'),
  number: t('ft_number'),
  textarea: t('ft_textarea'),
  select: t('ft_select'),
  date: t('ft_date'),
  checkbox: t('ft_checkbox'),
  consent: t('ft_consent'),
  file: t('ft_file'),
  hidden: t('ft_hidden'),
}
const asTypeOptions = (types: string[]) =>
  types.map((value) => {
    const locked = !isPro && PRO_FIELD_TYPES.has(value)
    return {
      label: (fieldTypeLabels[value] ?? value) + (locked ? ` · ${t('pro_badge')}` : ''),
      value,
      disabled: locked,
    }
  })

const phoneCountryLang = locale.startsWith('de') ? 'de' : 'en'
const phoneCountryOptions = __FB_PRO__
  ? PHONE_COUNTRIES.map((c) => ({
      label: `${c.name[phoneCountryLang]} (+${c.dial})`,
      value: c.iso,
    }))
  : []

function setDigitLimit(target: Record<string, any>, key: 'min_length' | 'max_length', v: number): void {
  const wasDigits = (Number(target.min_length) || 0) > 0 || (Number(target.max_length) || 0) > 0
  const n = Math.min(DIGIT_MAX, Math.max(0, Math.round(Number(v) || 0)))
  target[key] = n
  const min = Number(target.min_length) || 0
  const max = Number(target.max_length) || 0
  if (max > 0 && min > max) {
    target[key === 'min_length' ? 'max_length' : 'min_length'] = n
  }
  const isDigits = (Number(target.min_length) || 0) > 0 || (Number(target.max_length) || 0) > 0
  if (!wasDigits && isDigits && !target.autocomplete) {
    target.autocomplete = 'postal-code'
  }
}

const PLACEHOLDER_TYPES = ['text', 'email', 'phone', 'number', 'textarea', 'date', 'select']

const inputFieldTypes = asTypeOptions(['text', 'email', 'phone', 'number', 'textarea'])
const formFieldTypes = asTypeOptions([
  'text', 'email', 'phone', 'number', 'textarea', 'select', 'date', 'checkbox', 'consent', 'file', 'hidden',
])
const animations = [
  { label: t('anim_progress'), value: 'progress' },
  { label: t('anim_spinner'), value: 'spinner' },
  { label: t('anim_dots'), value: 'dots' },
  { label: t('anim_steps'), value: 'steps' },
]

const linkTypeOptions = [
  { label: t('link_custom'), value: 'custom' },
  { label: t('link_privacy'), value: 'privacy' },
]

const node = computed<any>(() => (ui.selectedNodeId ? findNode(ui.selectedNodeId) : null))

watch(
  node,
  (n) => {
    if (n && (!n.data || !n.data.config)) {
      n.data = { ...(n.data ?? {}), config: defaultConfig(n.type as StepType) }
    }
    if (n?.type === 'processing' && Array.isArray(n.data?.config?.steps)) {
      for (const s of n.data.config.steps) {
        if (!s.id) {
          s.id = shortId('pstep')
        }
      }
    }
    if (n?.type === 'result' && n.data?.config) {
      migrateResultConfig(n.data.config)
    }
    if ((n?.type === 'welcome' || n?.type === 'form') && n.data?.config) {
      const c = n.data.config
      if (c.trust_enabled === undefined) {
        c.trust_enabled =
          n.type === 'welcome' || (c.fields ?? []).some((f: any) => f.type === 'consent')
      }
      if (!c.trust_text) c.trust_text = t('default_trust_text')
      if (c.trust_icon === undefined) c.trust_icon = 'ti-shield-check'
      if (!c.link_type) c.link_type = 'custom'
      if (c.link_label === undefined) c.link_label = ''
      if (c.link_url === undefined) c.link_url = ''
      if (n.type === 'form' && c.show_back === undefined) c.show_back = true
    }
  },
  { immediate: true }
)

const cfg = computed<any>(() => node.value?.data?.config ?? {})
const stepLabel = computed(() => (node.value ? STEP_LABELS[node.value.type as StepType] : ''))
const accent = computed(() => (node.value ? STEP_COLORS[node.value.type as StepType] : '#64748b'))
const accentSoft = computed(() => (node.value ? STEP_COLORS_SOFT[node.value.type as StepType] : '#eef1f5'))
const stepIcon = computed(() => (node.value ? STEP_ICONS[node.value.type as StepType] : 'ti-square'))

const formHasFollowUp = computed(() => {
  if (node.value?.type !== 'form') {
    return false
  }
  return getEdges.value.some((edge) => {
    if (edge.source !== node.value!.id) {
      return false
    }
    const target = findNode(edge.target) as any
    if (!target) {
      return false
    }
    const finalResult = target.type === 'result' && target.data?.config?.intermediate !== true
    return !finalResult && target.type !== 'link'
  })
})

const resultHasNext = computed(() =>
  !!node.value && getEdges.value.some((edge) => edge.source === node.value!.id)
)

const hasNextButtonBlock = computed(() =>
  (cfg.value.blocks ?? []).some(
    (block: any) => block?.type === 'button' && (block.action || 'next') === 'next'
  )
)

const open = reactive({ inhalt: true })

function setMultiple(value: boolean): void {
  cfg.value.multiple = value

  if (value && node.value) {
    const stale = getEdges.value.filter(
      (e) =>
        e.source === node.value.id &&
        e.sourceHandle &&
        !String(e.sourceHandle).startsWith('out-')
    )
    if (stale.length) {
      removeEdges(stale.map((e) => e.id))
    }
  }
}

function addOption(): void {
  cfg.value.options = [
    ...cfg.value.options,
    { id: shortId('opt'), label: t('new_option'), description: '', value: '', icon: '', image_url: '', score: 0 },
  ]
}
function removeOption(i: number): void {
  const removed = cfg.value.options[i]
  cfg.value.options = cfg.value.options.filter((_: unknown, idx: number) => idx !== i)

  if (removed?.id && node.value) {
    const orphaned = getEdges.value.filter(
      (e) => e.source === node.value.id && e.sourceHandle === removed.id
    )
    if (orphaned.length) {
      removeEdges(orphaned.map((e) => e.id))
    }
  }
}

function addField(): void {
  cfg.value.fields.push({ id: shortId('field'), type: 'text', label: t('new_field'), placeholder: '', required: false })
}

const weightSum = computed(() =>
  Array.isArray(cfg.value?.variants)
    ? cfg.value.variants.reduce((sum: number, v: { weight?: number }) => sum + (Number(v.weight) || 0), 0)
    : 0
)

function addVariant(): void {
  const letter = String.fromCharCode(65 + cfg.value.variants.length)
  cfg.value.variants = [
    ...cfg.value.variants,
    { id: shortId('var'), label: `${t('abtest_variant')} ${letter}`, weight: 0 },
  ]
}

function removeVariant(i: number): void {
  const removed = cfg.value.variants[i]
  cfg.value.variants = cfg.value.variants.filter((_: unknown, idx: number) => idx !== i)

  if (removed?.id && node.value) {
    const orphaned = getEdges.value.filter(
      (e) => e.source === node.value.id && e.sourceHandle === removed.id
    )
    if (orphaned.length) {
      removeEdges(orphaned.map((e) => e.id))
    }
  }
}

function setAnimation(value: string): void {
  cfg.value.animation = value
  if (value === 'steps' && (!Array.isArray(cfg.value.steps) || !cfg.value.steps.length)) {
    cfg.value.steps = [
      { id: shortId('pstep'), label: t('processing_step_1') },
      { id: shortId('pstep'), label: t('processing_step_2') },
      { id: shortId('pstep'), label: t('processing_step_3') },
    ]
  }
}

function addProcStep(): void {
  cfg.value.steps = [...(cfg.value.steps ?? []), { id: shortId('pstep'), label: '' }]
}

function removeProcStep(i: number): void {
  cfg.value.steps = cfg.value.steps.filter((_: unknown, idx: number) => idx !== i)
}

const selectDrafts = reactive<Record<string, string>>({})

function selectOptionsText(field: Record<string, any>): string {
  return selectDrafts[field.id] ?? (field.options ?? []).join('\n')
}

function setSelectOptions(field: Record<string, any>, value: string): void {
  selectDrafts[field.id] = value
  field.options = value
    .split('\n')
    .map((line: string) => line.trim())
    .filter(Boolean)
}

function setFieldType(field: Record<string, any>, type: string): void {
  field.type = type
  if (type === 'select' && !Array.isArray(field.options)) {
    field.options = []
  }
  if (type === 'hidden') {
    if (field.hidden_value === undefined) field.hidden_value = ''
    if (field.hidden_source === undefined) field.hidden_source = 'param'
  }
  if (type === 'phone' && !field.default_country) {
    field.default_country = 'DE'
  }
  if (type === 'file') {
    if (!field.accept) field.accept = '.pdf,.doc,.docx'
    if (!field.max_files) field.max_files = 1
    if (!field.max_size_mb) field.max_size_mb = 5
  }
  if (type === 'consent') {
    field.required = true
    if (field.consent_text === undefined) field.consent_text = ''
    if (!field.link_type) field.link_type = 'privacy'
    if (!field.link_label) field.link_label = t('default_privacy_label')
    if (field.link_url === undefined) field.link_url = ''
  }
}
function removeField(i: number): void {
  cfg.value.fields.splice(i, 1)
}

function remove(): void {
  if (node.value) {
    removeNodes([node.value.id])
    ui.clear()
  }
}

const textPlaceholders = computed(() =>
  node.value
    ? collectTextPlaceholders(getNodes.value as any[], getEdges.value as any[], node.value.id)
    : []
)

function insertPlaceholder(ph: string): void {
  if (!insertActiveToken(ph) && node.value?.type === 'result') {
    cfg.value.body = `${cfg.value.body ?? ''}${ph}`
  }
}

const OP_SHORT: Record<string, string> = {
  greater_than: '>',
  less_than: '<',
  equals: '=',
  not_equals: '≠',
}

const edge = computed<any>(() => (ui.selectedEdgeId ? findEdge(ui.selectedEdgeId) : null))
const edgeSource = computed<any>(() => (edge.value ? findNode(edge.value.source) : null))
const edgeTarget = computed<any>(() => (edge.value ? findNode(edge.value.target) : null))

const edgeSourceLabel = computed(() => edgeSource.value?.data?.label || edgeSource.value?.id || '?')
const edgeTargetLabel = computed(() => edgeTarget.value?.data?.label || edgeTarget.value?.id || '?')

const edgeOptionBinding = computed<string | null>(() => {
  if (!edge.value?.sourceHandle || String(edge.value.sourceHandle).startsWith('out-')) {
    return null
  }
  if (edgeSource.value?.type === 'abtest') {
    const variant = (edgeSource.value?.data?.config?.variants ?? []).find(
      (v: any) => v.id === edge.value.sourceHandle
    )
    return variant ? tf('edge_variant_named', variant.label) : t('edge_option_deleted')
  }
  if (edgeSource.value?.type !== 'choice') {
    return null
  }
  if (edge.value.sourceHandle === '__default') {
    return t('edge_option_default')
  }
  const opt = (edgeSource.value?.data?.config?.options ?? []).find(
    (o: any) => o.id === edge.value.sourceHandle
  )
  return opt ? tf('edge_option_named', opt.label) : t('edge_option_deleted')
})

const condType = computed(() => edgeConditionType(edgeSource.value, edge.value?.sourceHandle))

const cond = computed<any>(() => edge.value?.data?.condition ?? null)
const edgeMode = computed(() => (cond.value ? 'cond' : 'always'))

const condSubjectLabel = computed(() => {
  if (condType.value === 'calc') {
    return tf('result_from', edgeSourceLabel.value)
  }
  return tf('answer_from', edgeSourceLabel.value)
})

const operatorOptions = computed(() => {
  const opLabels: Record<string, string> = {
    greater_than: t('op_greater'),
    less_than: t('op_less'),
    equals: t('op_equals'),
    not_equals: t('op_not_equals'),
    contains: t('op_contains'),
    not_contains: t('op_not_contains'),
    between: t('op_between'),
  }
  const ops =
    condType.value === 'choice'
      ? ['contains', 'not_contains']
      : condType.value === 'input-text'
        ?
          ['equals', 'not_equals', 'between']
        : ['greater_than', 'less_than', 'equals', 'not_equals', 'between']
  return ops.map((value) => ({ label: opLabels[value], value }))
})

watch(
  () => cond.value?.operator,
  (op) => {
    if (!cond.value) {
      return
    }
    if (op === 'between') {
      cond.value.value2 ??= 0
      if (typeof cond.value.value !== 'number') {
        cond.value.value = Number(cond.value.value) || 0
      }
    } else if (cond.value.value2 !== undefined) {
      delete cond.value.value2
    }
  }
)

const choiceValueOptions = computed(() =>
  (edgeSource.value?.data?.config?.options ?? []).map((o: any) => ({
    label: o.label || 'Option',
    value: o.id,
  }))
)

function setEdgeMode(mode: string): void {
  if (!edge.value) {
    return
  }
  edge.value.data = {
    ...(edge.value.data ?? {}),
    condition: mode === 'cond' ? defaultConditionFor(edgeSource.value, condType.value) : null,
  }
}

function conditionLabel(c: any): string {
  if (!c) {
    return ''
  }
  if (c.operator === 'between') {
    return `${c.value}–${c.value2}`
  }
  const op =
    c.operator === 'contains'
      ? t('op_short_contains')
      : c.operator === 'not_contains'
        ? t('op_short_not_contains')
        : (OP_SHORT[c.operator] ?? c.operator)
  if (condType.value === 'choice') {
    const opt = (edgeSource.value?.data?.config?.options ?? []).find((o: any) => o.id === c.value)
    return `${op} ${opt?.label ?? c.value}`
  }
  return `${op} ${c.value}`
}

watch(
  () => edge.value?.data?.condition,
  (c) => {
    if (edge.value) {
      edge.value.label = c ? conditionLabel(c) : ''
    }
  },
  { deep: true }
)

function removeSelectedEdge(): void {
  if (edge.value) {
    removeEdges([edge.value.id])
    ui.clear()
  }
}

const GROUP_META: Record<string, { icon: string; key: string }> = {
  documents: { icon: 'ti-file-text', key: 'upload_group_documents' },
  images: { icon: 'ti-photo', key: 'upload_group_images' },
  spreadsheets: { icon: 'ti-table', key: 'upload_group_spreadsheets' },
  presentations: { icon: 'ti-presentation', key: 'upload_group_presentations' },
  archives: { icon: 'ti-file-zip', key: 'upload_group_archives' },
  media: { icon: 'ti-movie', key: 'upload_group_media' },
}

const serverMaxMb = window.wpfbBuilder?.uploads?.maxMb ?? 100

const uploadGroups = computed(() => {
  const groups = window.wpfbBuilder?.uploads?.groups ?? {}
  return Object.entries(groups).map(([id, exts]) => ({
    id,
    exts: exts as string[],
    icon: GROUP_META[id]?.icon ?? 'ti-file',
    label: GROUP_META[id] ? t(GROUP_META[id].key) : id,
  }))
})

function acceptList(field: Record<string, any>): string[] {
  return String(field.accept ?? '')
    .split(',')
    .map((part) => part.trim().replace(/^\./, '').toLowerCase())
    .filter(Boolean)
}

function groupState(field: Record<string, any>, group: { exts: string[] }): 'off' | 'partial' | 'on' {
  const active = acceptList(field)
  const hits = group.exts.filter((ext) => active.includes(ext)).length
  if (!hits) return 'off'
  return hits === group.exts.length ? 'on' : 'partial'
}

function toggleGroup(field: Record<string, any>, group: { exts: string[] }): void {
  const active = new Set(acceptList(field))
  const enabled = groupState(field, group) !== 'off'
  group.exts.forEach((ext) => (enabled ? active.delete(ext) : active.add(ext)))
  field.accept = [...active].map((ext) => '.' + ext).join(',')
}

const HIDDEN_PRESETS = ['gclid', 'fbclid', 'ref', 'partner', 'utm_content', 'utm_term']

const hiddenModeOptions = computed(() => [
  { label: t('hidden_mode_param'), value: 'param' },
  { label: t('hidden_mode_text'), value: 'text' },
])

function hiddenMode(field: Record<string, any>): 'param' | 'text' {
  const stored = field.hidden_source
  if ('param' === stored || 'text' === stored) {
    return stored
  }
  return /^\{[\w-]+\}$/.test(String(field.hidden_value ?? '')) ? 'param' : 'text'
}

function hiddenParam(field: Record<string, any>): string {
  const match = String(field.hidden_value ?? '').match(/^\{([\w-]+)\}$/)
  return match ? match[1] : ''
}

function setHiddenParam(field: Record<string, any>, name: string): void {
  const clean = String(name).trim().replace(/[^\w-]/g, '')
  field.hidden_value = clean ? `{${clean}}` : ''
}

function setHiddenMode(field: Record<string, any>, mode: string): void {
  field.hidden_source = 'param' === mode ? 'param' : 'text'

  if ('param' === mode) {
    const current = String(field.hidden_value ?? '').trim()
    setHiddenParam(field, /^[\w-]+$/.test(current) ? current : '')
    return
  }
  field.hidden_value = hiddenParam(field) || ''
}

const inheritedConsentText = computed(
  () => window.wpfbBuilder?.privacy?.consent_text || t('default_consent_text')
)

</script>