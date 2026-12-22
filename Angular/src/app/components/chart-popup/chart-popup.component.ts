import {
    Component,
    Input,
    Output,
    EventEmitter,
    ViewChild,
    OnDestroy,
    ChangeDetectionStrategy,
    signal,
    computed,
} from '@angular/core';
import { Subscription } from 'rxjs';

import { ChartViewerComponent } from '../chart-viewer/chart-viewer.component';
import { seriesTypes, pieSeriesTypes, defaults } from '../../utils/chart-data';
import { capitalizeFirst } from '../../utils/helpers';
import { ScreenService } from '../../services/screen.service';

import type { CategoryField, SeriesField, SeriesType } from '../../utils/chart-data';
import type { ChartDataSource } from '../../utils/chart-api';

import type { DxDropDownButtonTypes } from 'devextreme-angular/ui/drop-down-button';
import type { PositionConfig } from 'devextreme-angular/common/core/animation';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxChartModule } from 'devextreme-angular/ui/chart';
import { DxPieChartModule } from 'devextreme-angular/ui/pie-chart';
import { DxPopupModule } from 'devextreme-angular/ui/popup';
import { DxPopoverModule } from 'devextreme-angular/ui/popover';
import { DxTabsModule } from 'devextreme-angular/ui/tabs';
import { DxToolbarModule } from 'devextreme-angular/ui/toolbar';
import { DxFormModule } from 'devextreme-angular/ui/form';
import { DxDropDownButtonModule } from 'devextreme-angular/ui/drop-down-button';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { DxSwitchModule } from 'devextreme-angular/ui/switch';
import { DxTagBoxModule } from 'devextreme-angular/ui/tag-box';
import { SeriesTypesTabsComponent } from '../series-types-tabs/series-types-tabs.component';
import { ChartSettingsComponent } from '../chart-settings/chart-settings.component';

@Component({
    selector: 'app-chart-popup',
    imports: [DxDataGridModule, DxButtonModule, DxChartModule, DxPieChartModule, DxPopupModule, DxPopoverModule, DxTabsModule, DxToolbarModule, DxFormModule, DxDropDownButtonModule, DxSelectBoxModule, DxSwitchModule, DxTagBoxModule, ChartViewerComponent, SeriesTypesTabsComponent, ChartSettingsComponent],
    templateUrl: './chart-popup.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrls: ['./chart-popup.component.scss']
})
export class ChartPopupComponent implements OnDestroy {

    @Input() visible = false;
    @Input() chartData: ChartDataSource = { store: [], paginate: false };
    @Input() onlySelected = false;
    @Input() hasSelectedRows = false;

    @Output() visibleChange = new EventEmitter<boolean>();
    @Output() onlySelectedChange = new EventEmitter<boolean>();

    @ViewChild('chartViewerRef', { static: false }) chartViewerRef?: ChartViewerComponent;

    readonly currentSeriesType = signal<SeriesType>(seriesTypes[defaults.seriesTypeIndex]);
    readonly currentCategory = signal<CategoryField>(defaults.category);
    readonly currentSeriesFields = signal<SeriesField[]>([...defaults.series]);
    readonly settingsVisible = signal(false);
    readonly isSmall = signal(false);
    printButtonSettings = { icon: 'print', text: 'Print', stylingMode: 'text', onClick: this.onPrintClick.bind(this) }
    private readonly screenSubscription: Subscription;
    readonly wrapperAttr = { class: 'chart-popup' };
    readonly popoverPosition: PositionConfig = {
        at: { x: 'right', y: 'bottom' },
        my: { x: 'right', y: 'top' },
        offset: { y: -8 },
    };
    readonly exportItems = [
        { icon: 'image', text: 'PNG' },
        { icon: 'pdffile', text: 'PDF' },
        { icon: 'jpgfile', text: 'JPEG' },
        { icon: 'svgfile', text: 'SVG' },
    ];

    readonly popupWidth = computed(() => this.isSmall() ? 576 : 800);

    readonly chartTitle = computed(() => `${capitalizeFirst(this.currentSeriesType())} Chart`);

    readonly isPieSeriesType = computed(() => pieSeriesTypes.includes(this.currentSeriesType()));

    constructor(private readonly screenService: ScreenService) {
        this.isSmall.set(screenService.isSmall());
        this.screenSubscription = screenService.changed.subscribe(() => {
            this.isSmall.set(screenService.isSmall());
        });
    }

    ngOnDestroy(): void {
        this.screenSubscription.unsubscribe();
    }

    onSeriesTypeChange(newType: SeriesType): void {
        this.currentSeriesType.set(newType);
    }

    onCategoryChange(newCategory: CategoryField): void {
        this.currentCategory.set(newCategory);
    }

    onSeriesChange(newSeries: SeriesField[]): void {
        this.currentSeriesFields.set(newSeries);
    }

    onOnlySelectedChange(value: boolean): void {
        this.onlySelectedChange.emit(value);
    }

    onExportItemClick(e: DxDropDownButtonTypes.ItemClickEvent): void {
        this.chartViewerRef?.exportChart('Grid Data', (e.itemData as { text: string }).text);
    }

    onPrintClick(): void {
        this.chartViewerRef?.printChart();
    }

    toggleSettings(): void {
        this.settingsVisible.update((visible) => !visible);
    }

    onSettingsHiding(): void {
        this.settingsVisible.set(false);
    }

    onPopupHiding(): void {
        this.visibleChange.emit(false);
        this.settingsVisible.set(false);
    }
}
